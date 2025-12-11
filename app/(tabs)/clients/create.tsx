import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, TextInput, Switch } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useCreateClient } from '../../../src/hooks/useClients';
import { CreateClientRequest } from '../../../src/types/api.types';

type FormData = CreateClientRequest;

export default function CreateClientScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const createClient = useCreateClient();

  const { control, handleSubmit, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      postalCode: '',
      country: '',
      companyName: '',
      taxId: '',
      website: '',
      notes: '',
      isCompany: false,
    },
  });

  const isCompany = watch('isCompany');

  const onSubmit = async (data: FormData) => {
    try {
      await createClient.mutateAsync(data);
      Alert.alert(t('common.success'), 'Kunde erfolgreich erstellt');
      router.back();
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || 'Fehler beim Erstellen des Kunden');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.switchRow}>
              <Text variant="titleMedium">Firmenkunde</Text>
              <Controller
                control={control}
                name="isCompany"
                render={({ field: { onChange, value } }) => (
                  <Switch value={value} onValueChange={onChange} />
                )}
              />
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {isCompany ? 'Firmendaten' : 'Persönliche Daten'}
            </Text>

            <Controller
              control={control}
              name="name"
              rules={{ required: 'Name ist erforderlich' }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label={isCompany ? 'Kontaktperson *' : 'Name *'}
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

            {isCompany && (
              <Controller
                control={control}
                name="companyName"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    label="Firmenname"
                    value={value}
                    onChangeText={onChange}
                    mode="outlined"
                    style={styles.input}
                  />
                )}
              />
            )}

            <Controller
              control={control}
              name="email"
              rules={{
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Ungültige E-Mail-Adresse',
                },
              }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="E-Mail"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                  error={!!errors.email}
                />
              )}
            />
            {errors.email && (
              <Text style={styles.errorText}>{errors.email.message}</Text>
            )}

            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Telefon"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              )}
            />

            {isCompany && (
              <>
                <Controller
                  control={control}
                  name="website"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      label="Website"
                      value={value}
                      onChangeText={onChange}
                      mode="outlined"
                      keyboardType="url"
                      autoCapitalize="none"
                      style={styles.input}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="taxId"
                  render={({ field: { onChange, value } }) => (
                    <TextInput
                      label="Steuer-ID / UID"
                      value={value}
                      onChangeText={onChange}
                      mode="outlined"
                      style={styles.input}
                    />
                  )}
                />
              </>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Adresse
            </Text>

            <Controller
              control={control}
              name="address"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Straße & Hausnummer"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  style={styles.input}
                />
              )}
            />

            <View style={styles.row}>
              <Controller
                control={control}
                name="postalCode"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    label="PLZ"
                    value={value}
                    onChangeText={onChange}
                    mode="outlined"
                    style={[styles.input, styles.smallInput]}
                  />
                )}
              />

              <Controller
                control={control}
                name="city"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    label="Stadt"
                    value={value}
                    onChangeText={onChange}
                    mode="outlined"
                    style={[styles.input, styles.largeInput]}
                  />
                )}
              />
            </View>

            <Controller
              control={control}
              name="country"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Land"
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
            <Controller
              control={control}
              name="notes"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  label="Notizen"
                  value={value}
                  onChangeText={onChange}
                  mode="outlined"
                  multiline
                  numberOfLines={4}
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
            loading={createClient.isPending}
            disabled={createClient.isPending}
            style={styles.submitButton}
          >
            Kunde erstellen
          </Button>

          <Button
            mode="outlined"
            onPress={() => router.back()}
            disabled={createClient.isPending}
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  smallInput: {
    flex: 1,
  },
  largeInput: {
    flex: 2,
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
