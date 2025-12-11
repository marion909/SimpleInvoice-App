import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Divider } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useClient, useDeleteClient } from '../../../src/hooks/useClients';

export default function ClientDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: client, isLoading } = useClient(id);
  const deleteClient = useDeleteClient();

  const handleDelete = () => {
    Alert.alert(
      'Kunde löschen',
      'Möchten Sie diesen Kunden wirklich löschen?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteClient.mutateAsync(id);
              router.back();
            } catch (error: any) {
              Alert.alert(t('common.error'), error.message);
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!client) {
    return (
      <View style={styles.loading}>
        <Text>Kunde nicht gefunden</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <View>
              <Text variant="headlineSmall" style={styles.name}>
                {client.name}
              </Text>
              {client.companyName && (
                <Text variant="titleMedium" style={styles.companyName}>
                  {client.companyName}
                </Text>
              )}
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.section}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Kontaktinformationen
            </Text>
            {client.email && (
              <View style={styles.row}>
                <Text style={styles.label}>E-Mail:</Text>
                <Text style={styles.value}>{client.email}</Text>
              </View>
            )}
            {client.phone && (
              <View style={styles.row}>
                <Text style={styles.label}>Telefon:</Text>
                <Text style={styles.value}>{client.phone}</Text>
              </View>
            )}
            {client.website && (
              <View style={styles.row}>
                <Text style={styles.label}>Website:</Text>
                <Text style={styles.value}>{client.website}</Text>
              </View>
            )}
          </View>

          <Divider style={styles.divider} />

          <View style={styles.section}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Adresse
            </Text>
            {client.address && (
              <View style={styles.row}>
                <Text style={styles.label}>Straße:</Text>
                <Text style={styles.value}>{client.address}</Text>
              </View>
            )}
            {client.city && (
              <View style={styles.row}>
                <Text style={styles.label}>Stadt:</Text>
                <Text style={styles.value}>{client.city}</Text>
              </View>
            )}
            {client.postalCode && (
              <View style={styles.row}>
                <Text style={styles.label}>PLZ:</Text>
                <Text style={styles.value}>{client.postalCode}</Text>
              </View>
            )}
            {client.country && (
              <View style={styles.row}>
                <Text style={styles.label}>Land:</Text>
                <Text style={styles.value}>{client.country}</Text>
              </View>
            )}
          </View>

          {client.taxId && (
            <>
              <Divider style={styles.divider} />
              <View style={styles.section}>
                <Text variant="titleSmall" style={styles.sectionTitle}>
                  Steuerdaten
                </Text>
                <View style={styles.row}>
                  <Text style={styles.label}>Steuer-ID:</Text>
                  <Text style={styles.value}>{client.taxId}</Text>
                </View>
              </View>
            </>
          )}

          {client.notes && (
            <>
              <Divider style={styles.divider} />
              <View style={styles.section}>
                <Text variant="titleSmall" style={styles.sectionTitle}>
                  Notizen
                </Text>
                <Text style={styles.notes}>{client.notes}</Text>
              </View>
            </>
          )}
        </Card.Content>
      </Card>

      <View style={styles.actions}>
        <Button
          mode="contained"
          icon="pencil"
          onPress={() => router.push(`/(tabs)/clients/${id}/edit`)}
          style={styles.editButton}
        >
          Bearbeiten
        </Button>

        <Button
          mode="outlined"
          icon="delete"
          onPress={handleDelete}
          textColor="#FF3B30"
          style={styles.deleteButton}
        >
          {t('common.delete')}
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  content: {
    padding: 16,
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    borderRadius: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  name: {
    fontWeight: '700',
  },
  companyName: {
    color: '#8E8E93',
    marginTop: 4,
  },
  divider: {
    marginVertical: 16,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 8,
    color: '#007AFF',
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  label: {
    width: 100,
    color: '#8E8E93',
    fontSize: 14,
  },
  value: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  notes: {
    fontSize: 14,
    lineHeight: 20,
    color: '#3C3C43',
  },
  actions: {
    gap: 12,
  },
  editButton: {
    paddingVertical: 6,
  },
  deleteButton: {
    borderColor: '#FF3B30',
  },
});
