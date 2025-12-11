import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal as RNModal, TouchableOpacity, SafeAreaView } from 'react-native';
import { Text, Button, TextInput, SegmentedButtons, Card, IconButton, List } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateInvoice } from '../../../src/hooks/useInvoices';
import { useClients } from '../../../src/hooks/useClients';
import { useArticles } from '../../../src/hooks/useArticles';
import { CreateInvoiceRequest, Currency, Unit, LineItem } from '../../../src/types/api.types';
import { format } from 'date-fns';

type FormData = {
  clientId: string;
  issueDate: string;
  dueDate: string;
  currency: Currency;
  taxRate: number;
  notes?: string;
  terms?: string;
  lineItems: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    unit: Unit;
    taxRate: number;
  }>;
};

export default function CreateInvoiceScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const createInvoice = useCreateInvoice();
  
  const [showClientPicker, setShowClientPicker] = useState(false);
  const [showArticlePicker, setShowArticlePicker] = useState(false);

  const { data: clientsData } = useClients();
  const { data: articlesData } = useArticles();

  const clients = clientsData?.data || [];
  const articles = articlesData?.data || [];

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      clientId: '',
      issueDate: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
      currency: 'EUR',
      taxRate: 20,
      notes: '',
      terms: '',
      lineItems: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lineItems',
  });

  const selectedClientId = watch('clientId');
  const selectedClient = clients.find(c => c.id === selectedClientId);

  const addLineItem = () => {
    append({
      description: '',
      quantity: 1,
      unitPrice: 0,
      unit: 'PIECE',
      taxRate: watch('taxRate'),
    });
  };

  const addArticleAsLineItem = (articleId: string) => {
    const article = articles.find(a => a.id === articleId);
    if (article) {
      append({
        description: article.name + (article.description ? ` - ${article.description}` : ''),
        quantity: 1,
        unitPrice: article.unitPrice,
        unit: article.unit,
        taxRate: article.taxRate,
      });
      setShowArticlePicker(false);
    }
  };

  const calculateTotal = () => {
    const lineItems = watch('lineItems');
    const subtotal = lineItems.reduce((sum, item) => {
      return sum + (item.quantity * item.unitPrice);
    }, 0);
    return subtotal;
  };

  const onSubmit = async (data: FormData) => {
    // Validate required fields before submission
    if (!data.clientId) {
      Alert.alert(t('common.error'), 'Bitte wählen Sie einen Kunden aus.');
      return;
    }
    if (!data.lineItems || data.lineItems.length === 0) {
      Alert.alert(t('common.error'), 'Bitte fügen Sie mindestens eine Position hinzu.');
      return;
    }
    
    try {
      await createInvoice.mutateAsync(data);
      Alert.alert(t('common.success'), t('invoices.createSuccess'));
      router.back();
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || 'Fehler beim Erstellen der Rechnung');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('invoices.client')}
            </Text>

            {selectedClient ? (
              <View style={styles.selectedClient}>
                <View style={styles.clientInfo}>
                  <Text variant="titleSmall">{selectedClient.name}</Text>
                  <Text variant="bodySmall" style={styles.secondaryText}>
                    {selectedClient.email}
                  </Text>
                </View>
                <IconButton
                  icon="close"
                  size={20}
                  onPress={() => setValue('clientId', '')}
                />
              </View>
            ) : (
              <Button
                mode="outlined"
                icon="account-plus"
                onPress={() => setShowClientPicker(true)}
                style={styles.button}
              >
                {t('clients.title')} auswählen
              </Button>
            )}

            {errors.clientId && (
              <Text style={styles.errorText}>{errors.clientId.message}</Text>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('invoices.details')}
            </Text>

            <Controller
              control={control}
              name="issueDate"
              rules={{ required: 'Rechnungsdatum ist erforderlich' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('invoices.date')}
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  style={styles.input}
                />
              )}
            />

            <Controller
              control={control}
              name="dueDate"
              rules={{ required: 'Fälligkeitsdatum ist erforderlich' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('invoices.dueDate')}
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  style={styles.input}
                />
              )}
            />

            <Text variant="labelLarge" style={styles.label}>
              Währung
            </Text>
            <Controller
              control={control}
              name="currency"
              render={({ field: { onChange, value } }) => (
                <SegmentedButtons
                  value={value}
                  onValueChange={onChange}
                  buttons={[
                    { value: 'EUR', label: 'EUR' },
                    { value: 'USD', label: 'USD' },
                    { value: 'GBP', label: 'GBP' },
                  ]}
                  style={styles.segmented}
                />
              )}
            />

            <Controller
              control={control}
              name="taxRate"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('invoices.tax') + ' (%)'}
                  value={String(value)}
                  onChangeText={(text) => onChange(Number(text))}
                  keyboardType="numeric"
                  mode="outlined"
                  style={styles.input}
                />
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                {t('invoices.lineItems')}
              </Text>
              <View style={styles.lineItemButtons}>
                <IconButton
                  icon="plus"
                  size={20}
                  onPress={addLineItem}
                  mode="contained"
                />
                <IconButton
                  icon="tag"
                  size={20}
                  onPress={() => setShowArticlePicker(true)}
                  mode="contained-tonal"
                />
              </View>
            </View>

            {fields.map((field, index) => (
              <Card key={field.id} style={styles.lineItemCard}>
                <Card.Content>
                  <View style={styles.lineItemHeader}>
                    <Text variant="labelLarge">Position {index + 1}</Text>
                    <IconButton
                      icon="delete"
                      size={20}
                      onPress={() => remove(index)}
                    />
                  </View>

                  <Controller
                    control={control}
                    name={`lineItems.${index}.description`}
                    rules={{ required: 'Beschreibung ist erforderlich' }}
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        label="Beschreibung"
                        value={value}
                        onChangeText={onChange}
                        mode="outlined"
                        style={styles.input}
                        multiline
                      />
                    )}
                  />

                  <View style={styles.row}>
                    <Controller
                      control={control}
                      name={`lineItems.${index}.quantity`}
                      render={({ field: { onChange, value } }) => (
                        <TextInput
                          label="Menge"
                          value={String(value)}
                          onChangeText={(text) => onChange(Number(text))}
                          keyboardType="numeric"
                          mode="outlined"
                          style={[styles.input, styles.halfInput]}
                        />
                      )}
                    />

                    <Controller
                      control={control}
                      name={`lineItems.${index}.unitPrice`}
                      render={({ field: { onChange, value } }) => (
                        <TextInput
                          label="Preis"
                          value={String(value)}
                          onChangeText={(text) => onChange(Number(text))}
                          keyboardType="numeric"
                          mode="outlined"
                          style={[styles.input, styles.halfInput]}
                        />
                      )}
                    />
                  </View>

                  <Controller
                    control={control}
                    name={`lineItems.${index}.unit`}
                    render={({ field: { onChange, value } }) => (
                      <SegmentedButtons
                        value={value}
                        onValueChange={onChange}
                        buttons={[
                          { value: 'PIECE', label: 'Stk' },
                          { value: 'HOUR', label: 'Std' },
                          { value: 'DAY', label: 'Tag' },
                        ]}
                        style={styles.segmented}
                      />
                    )}
                  />
                </Card.Content>
              </Card>
            ))}

            {fields.length === 0 && (
              <Text variant="bodyMedium" style={styles.emptyText}>
                Keine Positionen. Klicke auf + um eine Position hinzuzufügen.
              </Text>
            )}

            <View style={styles.totalRow}>
              <Text variant="titleMedium">Zwischensumme:</Text>
              <Text variant="titleMedium" style={styles.totalAmount}>
                {calculateTotal().toFixed(2)} {watch('currency')}
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('invoices.notes')}
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              )}
            />

            <Controller
              control={control}
              name="terms"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={t('invoices.terms')}
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  multiline
                  numberOfLines={2}
                  style={styles.input}
                />
              )}
            />
          </Card.Content>
        </Card>

        <View style={styles.actions}>
          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={createInvoice.isPending}
            disabled={createInvoice.isPending}
            style={styles.submitButton}
          >
            {t('invoices.newInvoice')} erstellen
          </Button>

          <Button
            mode="outlined"
            onPress={() => router.back()}
            disabled={createInvoice.isPending}
          >
            {t('common.cancel')}
          </Button>
        </View>
      </ScrollView>

      <RNModal
        visible={showClientPicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowClientPicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {t('clients.title')} auswählen
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => setShowClientPicker(false)}
            />
          </View>
          <ScrollView style={styles.modalScroll}>
            {clients.map((client) => (
              <List.Item
                key={client.id}
                title={client.name}
                description={client.email}
                onPress={() => {
                  setValue('clientId', client.id);
                  setShowClientPicker(false);
                }}
                left={(props) => <List.Icon {...props} icon="account" />}
              />
            ))}
          </ScrollView>
        </SafeAreaView>
      </RNModal>

      <RNModal
        visible={showArticlePicker}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowArticlePicker(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {t('articles.title')} auswählen
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => setShowArticlePicker(false)}
            />
          </View>
          <ScrollView style={styles.modalScroll}>
            {articles.map((article) => (
              <List.Item
                key={article.id}
                title={article.name}
                description={`${article.unitPrice} ${watch('currency')} / ${article.unit}`}
                onPress={() => addArticleAsLineItem(article.id)}
                left={(props) => <List.Icon {...props} icon="tag" />}
              />
            ))}
          </ScrollView>
        </SafeAreaView>
      </RNModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    marginBottom: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  lineItemButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    marginBottom: 12,
  },
  halfInput: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    marginTop: 8,
  },
  segmented: {
    marginBottom: 12,
  },
  label: {
    marginBottom: 8,
    marginTop: 4,
  },
  selectedClient: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  clientInfo: {
    flex: 1,
  },
  secondaryText: {
    color: '#8E8E93',
    marginTop: 4,
  },
  lineItemCard: {
    marginBottom: 12,
    backgroundColor: '#F9F9F9',
  },
  lineItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#8E8E93',
    paddingVertical: 24,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  totalAmount: {
    color: '#007AFF',
    fontWeight: '600',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  submitButton: {
    paddingVertical: 6,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  modalTitle: {
    fontWeight: '600',
  },
  modalScroll: {
    flex: 1,
  },
});