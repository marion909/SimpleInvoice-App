import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, TextInput, SegmentedButtons } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateArticle } from '../../../src/hooks/useArticles';
import { CreateArticleRequest, Unit } from '../../../src/types/api.types';

type FormData = CreateArticleRequest;

export default function CreateArticleScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const createArticle = useCreateArticle();

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      name: '',
      description: '',
      unitPrice: 0,
      unit: 'PIECE',
      taxRate: 20,
      sku: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      await createArticle.mutateAsync(data);
      Alert.alert(t('common.success'), 'Artikel erfolgreich erstellt');
      router.back();
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || 'Fehler beim Erstellen des Artikels');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Artikelinformationen
            </Text>

            <Controller
              control={control}
              name="name"
              rules={{ required: 'Name ist erforderlich' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Artikelname *"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  style={styles.input}
                  error={!!errors.name}
                />
              )}
            />
            {errors.name && (
              <Text style={styles.errorText}>{errors.name.message}</Text>
            )}

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Beschreibung"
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
              name="sku"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="SKU / Artikelnummer"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  style={styles.input}
                />
              )}
            />
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Preis & Einheit
            </Text>

            <Controller
              control={control}
              name="unitPrice"
              rules={{
                required: 'Preis ist erforderlich',
                min: { value: 0, message: 'Preis muss positiv sein' },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Preis (EUR) *"
                  value={String(value)}
                  onChangeText={(text) => onChange(Number(text))}
                  mode="outlined"
                  keyboardType="numeric"
                  style={styles.input}
                  error={!!errors.unitPrice}
                />
              )}
            />
            {errors.unitPrice && (
              <Text style={styles.errorText}>{errors.unitPrice.message}</Text>
            )}

            <Text variant="labelLarge" style={styles.label}>
              Einheit
            </Text>
            <Controller
              control={control}
              name="unit"
              render={({ field: { onChange, value } }) => (
                <>
                  <SegmentedButtons
                    value={value}
                    onValueChange={onChange}
                    buttons={[
                      { value: 'PIECE', label: 'Stück' },
                      { value: 'HOUR', label: 'Stunde' },
                      { value: 'DAY', label: 'Tag' },
                    ]}
                    style={styles.segmented}
                  />
                  <SegmentedButtons
                    value={value}
                    onValueChange={onChange}
                    buttons={[
                      { value: 'KM', label: 'km' },
                      { value: 'M2', label: 'm²' },
                      { value: 'M3', label: 'm³' },
                    ]}
                    style={styles.segmented}
                  />
                </>
              )}
            />

            <Controller
              control={control}
              name="taxRate"
              rules={{
                required: 'Steuersatz ist erforderlich',
                min: { value: 0, message: 'Steuersatz muss >= 0 sein' },
                max: { value: 100, message: 'Steuersatz muss <= 100 sein' },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Steuersatz (%) *"
                  value={String(value)}
                  onChangeText={(text) => onChange(Number(text))}
                  mode="outlined"
                  keyboardType="numeric"
                  style={styles.input}
                  error={!!errors.taxRate}
                />
              )}
            />
            {errors.taxRate && (
              <Text style={styles.errorText}>{errors.taxRate.message}</Text>
            )}
          </Card.Content>
        </Card>

        <View style={styles.actions}>
          <Button
            mode="contained"
            onPress={handleSubmit(onSubmit)}
            loading={createArticle.isPending}
            disabled={createArticle.isPending}
            style={styles.submitButton}
          >
            Artikel erstellen
          </Button>

          <Button
            mode="outlined"
            onPress={() => router.back()}
            disabled={createArticle.isPending}
          >
            {t('common.cancel')}
          </Button>
        </View>
      </ScrollView>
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
  input: {
    marginBottom: 12,
  },
  label: {
    marginBottom: 8,
    marginTop: 4,
  },
  segmented: {
    marginBottom: 12,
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
    marginTop: -8,
    marginBottom: 8,
  },
});
