import React, { useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Card, Searchbar, FAB, Chip } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useClients } from '../../../src/hooks/useClients';
import { Client } from '../../../src/types/api.types';

export default function ClientsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { data, isLoading, refetch } = useClients();

  const clients = data?.data || [];

  const filteredClients = clients.filter(client => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      client.name.toLowerCase().includes(query) ||
      client.email?.toLowerCase().includes(query) ||
      client.companyName?.toLowerCase().includes(query)
    );
  });

  const renderClient = ({ item }: { item: Client }) => (
    <Card
      style={styles.card}
      onPress={() => router.push(`/(tabs)/clients/${item.id}`)}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.clientInfo}>
            <Text variant="titleMedium" style={styles.clientName}>
              {item.name}
            </Text>
            {item.companyName && (
              <Text variant="bodySmall" style={styles.companyName}>
                {item.companyName}
              </Text>
            )}
          </View>
          {item.isCompany && (
            <Chip compact mode="outlined" style={styles.companyChip}>
              Firma
            </Chip>
          )}
        </View>

        <View style={styles.cardDetails}>
          {item.email && (
            <Text variant="bodySmall" style={styles.detail}>
              📧 {item.email}
            </Text>
          )}
          {item.phone && (
            <Text variant="bodySmall" style={styles.detail}>
              📞 {item.phone}
            </Text>
          )}
          {item.address && (
            <Text variant="bodySmall" style={styles.detail}>
              📍 {item.address}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder={t('common.search')}
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />

      <FlatList
        data={filteredClients}
        renderItem={renderClient}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              {searchQuery
                ? 'Keine Kunden gefunden'
                : 'Noch keine Kunden erstellt'}
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/(tabs)/clients/create')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  searchbar: {
    margin: 16,
    marginBottom: 8,
    borderRadius: 12,
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    marginBottom: 12,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontWeight: '600',
  },
  companyName: {
    color: '#8E8E93',
    marginTop: 2,
  },
  companyChip: {
    height: 24,
  },
  cardDetails: {
    gap: 4,
  },
  detail: {
    color: '#8E8E93',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    color: '#8E8E93',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#007AFF',
  },
});
