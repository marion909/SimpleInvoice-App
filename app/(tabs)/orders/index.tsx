import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Searchbar, FAB, Chip, ActivityIndicator, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useOrders } from '../../../src/hooks/useOrders';
import { OrderStatus } from '../../../src/types/api.types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const STATUS_COLORS: Record<OrderStatus, string> = {
  DRAFT: '#8E8E93',
  IN_PROGRESS: '#007AFF',
  PARTIALLY_COMPLETED: '#FF9500',
  COMPLETED: '#34C759',
  CANCELLED: '#FF3B30',
  INVOICED: '#5856D6',
};

export default function OrdersScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>();

  const { data, isLoading, refetch, isRefetching } = useOrders({
    search: search || undefined,
    status: statusFilter,
  });

  // Refetch when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const orders = data?.data || [];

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

  const getStatusLabel = (status: OrderStatus) => {
    const statusMap: Record<OrderStatus, string> = {
      DRAFT: t('orders.draft'),
      IN_PROGRESS: t('orders.inProgress'),
      PARTIALLY_COMPLETED: t('orders.partiallyCompleted'),
      COMPLETED: t('orders.completed'),
      CANCELLED: t('orders.cancelled'),
      INVOICED: t('orders.invoiced'),
    };
    return statusMap[status] || status;
  };

  const renderOrderItem = ({ item }: { item: typeof orders[0] }) => (
    <Card
      style={styles.card}
      onPress={() => router.push(`/orders/${item.id}`)}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text variant="titleMedium" style={styles.orderNumber}>
              {item.orderNumber}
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
            {getStatusLabel(item.status)}
          </Chip>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Text variant="bodySmall" style={styles.label}>
              {t('orders.orderDate')}:
            </Text>
            <Text variant="bodySmall">{formatDate(item.orderDate)}</Text>
          </View>
          {item.deliveryDate && (
            <View style={styles.infoRow}>
              <Text variant="bodySmall" style={styles.label}>
                {t('orders.deliveryDate')}:
              </Text>
              <Text variant="bodySmall">{formatDate(item.deliveryDate)}</Text>
            </View>
          )}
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
            {t('orders.draft')}
          </Chip>
          <Chip
            selected={statusFilter === 'IN_PROGRESS'}
            onPress={() => setStatusFilter('IN_PROGRESS')}
            style={styles.filterChip}
          >
            {t('orders.inProgress')}
          </Chip>
          <Chip
            selected={statusFilter === 'COMPLETED'}
            onPress={() => setStatusFilter('COMPLETED')}
            style={styles.filterChip}
          >
            {t('orders.completed')}
          </Chip>
          <Chip
            selected={statusFilter === 'INVOICED'}
            onPress={() => setStatusFilter('INVOICED')}
            style={styles.filterChip}
          >
            {t('orders.invoiced')}
          </Chip>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text variant="bodyMedium" style={styles.emptyText}>
                {t('orders.noOrders')}
              </Text>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/orders/create')}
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
  orderNumber: {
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
