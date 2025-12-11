import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Searchbar, FAB, Chip, ActivityIndicator, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useQuotes } from '../../../src/hooks/useQuotes';
import { QuoteStatus } from '../../../src/types/api.types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const STATUS_COLORS: Record<QuoteStatus, string> = {
  DRAFT: '#8E8E93',
  SENT: '#007AFF',
  ACCEPTED: '#34C759',
  REJECTED: '#FF3B30',
  CONVERTED: '#5856D6',
  EXPIRED: '#FF9500',
};

export default function QuotesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuoteStatus | undefined>();

  const { data, isLoading, refetch, isRefetching } = useQuotes({
    search: search || undefined,
    status: statusFilter,
  });

  // Refetch when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const quotes = data?.data || [];

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (dateString: string | undefined | null) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      return format(date, 'dd.MM.yyyy', { locale: de });
    } catch {
      return '-';
    }
  };

  const renderQuoteItem = ({ item }: { item: typeof quotes[0] }) => (
    <Card
      style={styles.card}
      onPress={() => router.push(`/quotes/${item.id}`)}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text variant="titleMedium" style={styles.quoteNumber}>
              {item.quoteNumber}
            </Text>
            <Text variant="bodySmall" style={styles.clientName}>
              {item.client?.name}
            </Text>
          </View>
          <Chip
            mode="flat"
            style={[styles.statusChip, { backgroundColor: STATUS_COLORS[item.status] || '#8E8E93' }]}
            textStyle={styles.statusChipText}
          >
            {t(`quotes.${(item.status || 'DRAFT').toLowerCase()}`)}
          </Chip>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Text variant="bodySmall" style={styles.label}>
              {t('quotes.issueDate')}:
            </Text>
            <Text variant="bodySmall">{formatDate(item.issueDate)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text variant="bodySmall" style={styles.label}>
              {t('quotes.validUntil')}:
            </Text>
            <Text variant="bodySmall">{formatDate(item.validUntil)}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text variant="titleMedium" style={styles.amount}>
              {formatCurrency(item.totalAmount ?? 0, item.currency || 'EUR')}
            </Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Searchbar
          placeholder={t('common.search')}
          onChangeText={setSearch}
          value={search}
          style={styles.searchbar}
        />

        <View style={styles.filterChips}>
          <Chip
            selected={!statusFilter}
            onPress={() => setStatusFilter(undefined)}
            style={styles.filterChip}
          >
            {t('common.all')}
          </Chip>
          <Chip
            selected={statusFilter === 'DRAFT'}
            onPress={() => setStatusFilter('DRAFT')}
            style={styles.filterChip}
          >
            {t('quotes.draft')}
          </Chip>
          <Chip
            selected={statusFilter === 'SENT'}
            onPress={() => setStatusFilter('SENT')}
            style={styles.filterChip}
          >
            {t('quotes.sent')}
          </Chip>
          <Chip
            selected={statusFilter === 'ACCEPTED'}
            onPress={() => setStatusFilter('ACCEPTED')}
            style={styles.filterChip}
          >
            {t('quotes.accepted')}
          </Chip>
          <Chip
            selected={statusFilter === 'REJECTED'}
            onPress={() => setStatusFilter('REJECTED')}
            style={styles.filterChip}
          >
            {t('quotes.rejected')}
          </Chip>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={quotes}
          renderItem={renderQuoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text variant="bodyMedium" style={styles.emptyText}>
                {t('quotes.noQuotes')}
              </Text>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/quotes/create')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    padding: 16,
    paddingTop: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  searchbar: {
    marginBottom: 12,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    marginBottom: 4,
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    marginBottom: 12,
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  cardHeaderLeft: {
    flex: 1,
  },
  quoteNumber: {
    fontWeight: '600',
    marginBottom: 4,
  },
  clientName: {
    color: '#8E8E93',
  },
  statusChip: {
    marginLeft: 8,
  },
  statusChipText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  cardBody: {
    gap: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: '#8E8E93',
  },
  amount: {
    fontWeight: '600',
    color: '#007AFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 48,
    alignItems: 'center',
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
