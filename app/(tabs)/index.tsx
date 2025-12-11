import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Text, Card, Button, Surface, ActivityIndicator } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../src/contexts/AuthContext';
import { useFinancialOverview } from '../../src/hooks/useFinances';
import { useRouter } from 'expo-router';

export default function DashboardScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const router = useRouter();
  const { data: finances, isLoading, refetch, error } = useFinancialOverview();

  // Debug: Log finances data
  React.useEffect(() => {
    console.log('Dashboard finances data:', JSON.stringify(finances, null, 2));
    console.log('Dashboard finances error:', error);
  }, [finances, error]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  if (isLoading && !finances) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refetch} />
      }
    >
      <View style={styles.header}>
        <Text variant="headlineMedium" style={styles.title}>
          {t('dashboard.title')}
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          {t('common.welcome')}, {user?.name}!
        </Text>
      </View>

      {/* Debug: Show API response status */}
      {error && (
        <View style={{ backgroundColor: '#ffcccc', padding: 10, margin: 10, borderRadius: 8 }}>
          <Text style={{ color: '#cc0000', fontWeight: 'bold' }}>API Fehler:</Text>
          <Text style={{ color: '#cc0000' }}>{String(error)}</Text>
        </View>
      )}

      <View style={styles.content}>
        <Surface style={styles.statsCard} elevation={2}>
          <Text variant="titleMedium" style={styles.cardTitle}>
            {t('dashboard.overview')}
          </Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text variant="bodySmall" style={styles.statLabel}>
                {t('dashboard.revenue')}
              </Text>
              <Text variant="headlineSmall" style={styles.statValue}>
                {formatCurrency(finances?.totalRevenue ?? 0)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="bodySmall" style={styles.statLabel}>
                {t('dashboard.paid')}
              </Text>
              <Text variant="headlineSmall" style={[styles.statValue, styles.paidText]}>
                {formatCurrency(finances?.paidAmount ?? 0)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="bodySmall" style={styles.statLabel}>
                {t('dashboard.unpaid')}
              </Text>
              <Text variant="headlineSmall" style={[styles.statValue, styles.unpaidText]}>
                {formatCurrency(finances?.unpaidAmount ?? 0)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text variant="bodySmall" style={styles.statLabel}>
                {t('dashboard.overdue')}
              </Text>
              <Text variant="headlineSmall" style={[styles.statValue, styles.overdueText]}>
                {formatCurrency(finances?.overdueAmount ?? 0)}
              </Text>
            </View>
          </View>
        </Surface>

        <Surface style={styles.actionsCard} elevation={2}>
          <Text variant="titleMedium" style={styles.cardTitle}>
            {t('dashboard.quickActions')}
          </Text>
          <View style={styles.buttonGroup}>
            <Button 
              mode="contained" 
              icon="plus"
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/invoices/create')}
            >
              {t('dashboard.createInvoice')}
            </Button>
            <Button 
              mode="outlined" 
              icon="account-plus"
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/clients/create')}
            >
              {t('dashboard.addClient')}
            </Button>
          </View>
        </Surface>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.cardTitle}>
              Statistiken
            </Text>
            <View style={styles.statsList}>
              <View style={styles.statsRow}>
                <Text style={styles.statsLabel}>Gesamtanzahl Rechnungen:</Text>
                <Text style={styles.statsValue}>{finances?.invoiceCounts?.total ?? 0}</Text>
              </View>
              <View style={styles.statsRow}>
                <Text style={styles.statsLabel}>Bezahlte Rechnungen:</Text>
                <Text style={styles.statsValue}>{finances?.invoiceCounts?.paid ?? 0}</Text>
              </View>
              <View style={styles.statsRow}>
                <Text style={styles.statsLabel}>Offene Rechnungen:</Text>
                <Text style={styles.statsValue}>{finances?.invoiceCounts?.unpaid ?? 0}</Text>
              </View>
              <View style={styles.statsRow}>
                <Text style={styles.statsLabel}>Überfällige Rechnungen:</Text>
                <Text style={styles.statsValue}>{finances?.invoiceCounts?.overdue ?? 0}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#007AFF',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  subtitle: {
    color: '#FFFFFF',
    marginTop: 4,
    opacity: 0.9,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  statsCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  actionsCard: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  card: {
    borderRadius: 12,
  },
  cardTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
  },
  statLabel: {
    color: '#8E8E93',
    marginBottom: 4,
  },
  statValue: {
    fontWeight: '600',
  },
  paidText: {
    color: '#34C759',
  },
  unpaidText: {
    color: '#FF9500',
  },
  overdueText: {
    color: '#FF3B30',
  },
  buttonGroup: {
    gap: 12,
  },
  actionButton: {
    paddingVertical: 4,
  },
  statsList: {
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  statsLabel: {
    color: '#3C3C43',
    fontSize: 14,
  },
  statsValue: {
    fontWeight: '600',
    color: '#007AFF',
    fontSize: 14,
  },
});
