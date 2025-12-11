import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Modal as RNModal, SafeAreaView } from 'react-native';
import { Text, Button, TextInput, SegmentedButtons, Card, IconButton, List } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateOrder } from '../../../src/hooks/useOrders';
import { useClients } from '../../../src/hooks/useClients';
import { useArticles } from '../../../src/hooks/useArticles';
import { CreateOrderRequest, Currency, Unit } from '../../../src/types/api.types';
import { format } from 'date-fns';

type FormData = {
  clientId: string;
  orderDate: string;
  deliveryDate?: string;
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

export default function CreateOrderScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const createOrder = useCreateOrder();
  
  const [showClientPicker, setShowClientPicker] = useState(false);
  const [showArticlePicker, setShowArticlePicker] = useState(false);

  const { data: clientsData } = useClients();
  const { data: articlesData } = useArticles();

  const clients = clientsData?.data || [];
  const articles = articlesData?.data || [];

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      clientId: '',
      orderDate: format(new Date(), 'yyyy-MM-dd'),
      deliveryDate: '',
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
    if (!data.clientId) {
      Alert.alert(t('common.error'), t('orders.selectClientError'));
      return;
    }
    if (!data.lineItems || data.lineItems.length === 0) {
      Alert.alert(t('common.error'), t('orders.addLineItemError'));
      return;
    }
    
    try {
      const submitData: CreateOrderRequest = {
        ...data,
        deliveryDate: data.deliveryDate || undefined,
      };
      await createOrder.mutateAsync(submitData);
      Alert.alert(t('common.success'), t('orders.createSuccess'));
      router.back();
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('orders.createError'));
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.client')}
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
                {t('orders.selectClient')}
              </Button>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.details')}
            </Text>

            <Controller
              control={control}
              name="orderDate"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  mode="outlined"
                  label={t('orders.orderDate')}
                  value={value}
                  onChangeText={onChange}
                  placeholder="YYYY-MM-DD"
                  style={styles.input}
                />
              )}
            />

            <Controller
              control={control}
              name="deliveryDate"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  mode="outlined"
                  label={t('orders.deliveryDate') + ' (' + t('common.optional') + ')'}
                  value={value}
                  onChangeText={onChange}
                  placeholder="YYYY-MM-DD"
                  style={styles.input}
                />
              )}
            />

            <Text variant="labelLarge" style={styles.label}>{t('orders.currency')}</Text>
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
                    { value: 'CHF', label: 'CHF' },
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
                  mode="outlined"
                  label={t('orders.taxRate')}
                  value={value?.toString() || '0'}
                  onChangeText={(text) => onChange(parseFloat(text) || 0)}
                  keyboardType="decimal-pad"
                  right={<TextInput.Affix text="%" />}
                  style={styles.input}
                />
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.lineItems')}
            </Text>

            {fields.map((field, index) => (
              <View key={field.id} style={styles.lineItem}>
                <View style={styles.lineItemHeader}>
                  <Text variant="labelLarge">{t('orders.item')} {index + 1}</Text>
                  <IconButton
                    icon="delete"
                    size={20}
                    onPress={() => remove(index)}
                  />
                </View>

                <Controller
                  control={control}
                  name={`lineItems.${index}.description`}
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      mode="outlined"
                      label={t('articles.description')}
                      value={value}
                      onChangeText={onChange}
                      style={styles.input}
                    />
                  )}
                />

                <View style={styles.lineItemRow}>
                  <Controller
                    control={control}
                    name={`lineItems.${index}.quantity`}
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        mode="outlined"
                        label={t('orders.quantity')}
                        value={value?.toString() || '0'}
                        onChangeText={(text) => onChange(parseFloat(text) || 0)}
                        keyboardType="decimal-pad"
                        style={[styles.input, styles.smallInput]}
                      />
                    )}
                  />

                  <Controller
                    control={control}
                    name={`lineItems.${index}.unitPrice`}
                    render={({ field: { onChange, value } }) => (
                      <TextInput
                        mode="outlined"
                        label={t('orders.price')}
                        value={value?.toString() || '0'}
                        onChangeText={(text) => onChange(parseFloat(text) || 0)}
                        keyboardType="decimal-pad"
                        style={[styles.input, styles.smallInput]}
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
                        { value: 'PIECE', label: t('units.piece') },
                        { value: 'HOUR', label: t('units.hour') },
                        { value: 'DAY', label: t('units.day') },
                      ]}
                      style={styles.segmented}
                    />
                  )}
                />
              </View>
            ))}

            <View style={styles.addButtons}>
              <Button
                mode="outlined"
                icon="plus"
                onPress={addLineItem}
                style={styles.addButton}
              >
                {t('orders.addItem')}
              </Button>
              <Button
                mode="outlined"
                icon="package-variant"
                onPress={() => setShowArticlePicker(true)}
                style={styles.addButton}
              >
                {t('orders.addFromArticle')}
              </Button>
            </View>

            <View style={styles.totalRow}>
              <Text variant="titleMedium">{t('orders.total')}:</Text>
              <Text variant="titleMedium" style={styles.totalAmount}>
                {new Intl.NumberFormat('de-DE', {
                  style: 'currency',
                  currency: watch('currency'),
                }).format(calculateTotal())}
              </Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.additional')}
            </Text>

            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  mode="outlined"
                  label={t('orders.notes')}
                  value={value}
                  onChangeText={onChange}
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
                  mode="outlined"
                  label={t('orders.terms')}
                  value={value}
                  onChangeText={onChange}
                  multiline
                  numberOfLines={3}
                  style={styles.input}
                />
              )}
            />
          </Card.Content>
        </Card>

        <Button
          mode="contained"
          icon="content-save"
          onPress={handleSubmit(onSubmit)}
          loading={createOrder.isPending}
          disabled={createOrder.isPending}
          style={styles.submitButton}
        >
          {t('orders.createOrder')}
        </Button>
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
              {t('orders.selectClient')}
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => setShowClientPicker(false)}
            />
          </View>
          <ScrollView style={styles.modalList}>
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
              {t('orders.selectArticle')}
            </Text>
            <IconButton
              icon="close"
              size={24}
              onPress={() => setShowArticlePicker(false)}
            />
          </View>
          <ScrollView style={styles.modalList}>
            {articles.map((article) => (
              <List.Item
                key={article.id}
                title={article.name}
                description={`${new Intl.NumberFormat('de-DE', {
                  style: 'currency',
                  currency: 'EUR',
                }).format(article.unitPrice)} / ${article.unit}`}
                onPress={() => addArticleAsLineItem(article.id)}
                left={(props) => <List.Icon {...props} icon="package-variant" />}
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
    color: '#007AFF',
  },
  selectedClient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 12,
  },
  clientInfo: {
    flex: 1,
  },
  secondaryText: {
    color: '#8E8E93',
    marginTop: 4,
  },
  button: {
    marginTop: 8,
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  label: {
    marginTop: 8,
    marginBottom: 8,
    color: '#8E8E93',
  },
  segmented: {
    marginBottom: 12,
  },
  lineItem: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  lineItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  lineItemRow: {
    flexDirection: 'row',
    gap: 12,
  },
  smallInput: {
    flex: 1,
  },
  addButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  addButton: {
    flex: 1,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  totalAmount: {
    fontWeight: '600',
    color: '#007AFF',
  },
  submitButton: {
    marginTop: 8,
    marginBottom: 32,
    borderRadius: 8,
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
  modalList: {
    flex: 1,
  },
});
