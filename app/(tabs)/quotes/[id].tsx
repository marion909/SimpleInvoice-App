import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, ActivityIndicator, Chip, Card, Divider, DataTable } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { 
  useQuote, 
  useDeleteQuote, 
  useSendQuote, 
  useAcceptQuote, 
  useRejectQuote, 
  useConvertQuoteToOrder 
} from '../../../src/hooks/useQuotes';
import { QuoteStatus } from '../../../src/types/api.types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { quotesApi } from '../../../src/api/quotes';

const STATUS_COLORS: Record<QuoteStatus, string> = {
  DRAFT: '#8E8E93',
  SENT: '#007AFF',
  ACCEPTED: '#34C759',
  REJECTED: '#FF3B30',
  CONVERTED: '#5856D6',
  EXPIRED: '#FF9500',
};

export default function QuoteDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: quote, isLoading, refetch } = useQuote(id);
  const deleteQuote = useDeleteQuote();
  const sendQuote = useSendQuote();
  const acceptQuote = useAcceptQuote();
  const rejectQuote = useRejectQuote();
  const convertToOrder = useConvertQuoteToOrder();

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

  const handleDownloadPDF = async () => {
    try {
      setIsDownloading(true);
      const pdfUrl = quotesApi.getQuotePdfUrl(id);
      
      const fileName = `quote-${quote?.quoteNumber || 'download'}.pdf`;
      const fileUri = FileSystem.cacheDirectory + fileName;
      
      const sessionCookie = await AsyncStorage.getItem('session-cookie');
      
      const downloadResult = await FileSystem.downloadAsync(pdfUrl, fileUri, {
        headers: sessionCookie ? { Cookie: sessionCookie } : undefined,
      });
      
      if (downloadResult.status !== 200) {
        throw new Error(`Download failed with status ${downloadResult.status}`);
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadResult.uri, {
          mimeType: 'application/pdf',
          dialogTitle: t('quotes.sharePDF'),
        });
      } else {
        Alert.alert(t('common.success'), 'PDF heruntergeladen: ' + downloadResult.uri);
      }
    } catch (error: any) {
      console.error('PDF download error:', error);
      Alert.alert(t('common.error'), `Fehler beim Herunterladen der PDF: ${error.message || 'Unbekannter Fehler'}`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSendQuote = () => {
    Alert.alert(
      t('quotes.sendQuote'),
      t('quotes.sendConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.send'),
          onPress: async () => {
            try {
              await sendQuote.mutateAsync(id);
              Alert.alert(t('common.success'), t('quotes.sendSuccess'));
            } catch (error) {
              Alert.alert(t('common.error'), t('quotes.sendError'));
            }
          },
        },
      ]
    );
  };

  const handleAcceptQuote = () => {
    Alert.alert(
      t('quotes.acceptQuote'),
      t('quotes.acceptConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              await acceptQuote.mutateAsync(id);
              // Refetch to get updated status before showing success
              await refetch();
              Alert.alert(t('common.success'), t('quotes.acceptSuccess'));
            } catch (error) {
              Alert.alert(t('common.error'), t('quotes.acceptError'));
            }
          },
        },
      ]
    );
  };

  const handleRejectQuote = () => {
    Alert.alert(
      t('quotes.rejectQuote'),
      t('quotes.rejectConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              await rejectQuote.mutateAsync(id);
              Alert.alert(t('common.success'), t('quotes.rejectSuccess'));
            } catch (error) {
              Alert.alert(t('common.error'), t('quotes.rejectError'));
            }
          },
        },
      ]
    );
  };

  const handleConvertToOrder = async () => {
    // First refetch to ensure we have the latest status
    console.log('Converting quote - refetching latest status...');
    const { data: currentQuote } = await refetch();
    console.log('Current quote status:', currentQuote?.status);
    
    if (currentQuote?.status !== 'ACCEPTED') {
      Alert.alert(
        t('common.error'),
        `Das Angebot hat Status "${currentQuote?.status}" - es muss zuerst angenommen werden (Status: ACCEPTED).`
      );
      return;
    }
    
    Alert.alert(
      t('quotes.convertToOrder'),
      t('quotes.convertConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              console.log('Starting conversion for quote:', id);
              const result = await convertToOrder.mutateAsync(id);
              console.log('Convert result:', JSON.stringify(result, null, 2));
              
              if (result?.order?.id) {
                Alert.alert(t('common.success'), t('quotes.convertSuccess'), [
                  {
                    text: 'OK',
                    onPress: () => router.replace(`/orders/${result.order.id}`),
                  },
                ]);
              } else {
                console.error('No order ID in result:', result);
                Alert.alert(t('common.error'), 'Order wurde erstellt aber ID fehlt');
              }
            } catch (error: any) {
              console.error('Convert error:', error);
              Alert.alert(t('common.error'), error?.message || t('quotes.convertError'));
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      t('common.delete'),
      t('quotes.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteQuote.mutateAsync(id);
              Alert.alert(t('common.success'), t('quotes.deleteSuccess'));
              router.back();
            } catch (error) {
              Alert.alert(t('common.error'), 'Fehler beim Löschen');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!quote) {
    return (
      <View style={styles.container}>
        <Text>{t('quotes.notFound')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text variant="headlineMedium" style={styles.quoteNumber}>
            {quote.quoteNumber}
          </Text>
          <Chip
            mode="flat"
            style={[styles.statusChip, { backgroundColor: STATUS_COLORS[quote.status] || '#8E8E93' }]}
            textStyle={styles.statusChipText}
          >
            {t(`quotes.${(quote.status || 'DRAFT').toLowerCase()}`)}
          </Chip>
        </View>
      </View>

      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('quotes.client')}
            </Text>
            <Text variant="titleSmall">{quote.client?.name}</Text>
            {quote.client?.email && (
              <Text variant="bodySmall" style={styles.secondaryText}>
                {quote.client.email}
              </Text>
            )}
            {quote.client?.address && (
              <Text variant="bodySmall" style={styles.secondaryText}>
                {quote.client.address}
              </Text>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('quotes.details')}
            </Text>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                {t('quotes.issueDate')}:
              </Text>
              <Text variant="bodyMedium">{formatDate(quote.issueDate)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                {t('quotes.validUntil')}:
              </Text>
              <Text variant="bodyMedium">{formatDate(quote.validUntil)}</Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('quotes.lineItems')}
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>{t('articles.description')}</DataTable.Title>
                <DataTable.Title numeric>{t('quotes.quantity')}</DataTable.Title>
                <DataTable.Title numeric>{t('quotes.price')}</DataTable.Title>
              </DataTable.Header>

              {(quote.lineItems || []).map((item, index) => (
                <DataTable.Row key={index}>
                  <DataTable.Cell>{item.description || ''}</DataTable.Cell>
                  <DataTable.Cell numeric>
                    {item.quantity ?? 0} {item.unit || ''}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    {formatCurrency(item.unitPrice ?? 0, quote.currency || 'EUR')}
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>

            <Divider style={styles.divider} />

            <View style={styles.totalsRow}>
              <Text variant="bodyMedium">{t('quotes.subtotal')}:</Text>
              <Text variant="bodyMedium">
                {formatCurrency(quote.subtotal ?? 0, quote.currency || 'EUR')}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text variant="bodyMedium">
                {t('quotes.tax')} ({quote.taxRate ?? 0}%):
              </Text>
              <Text variant="bodyMedium">
                {formatCurrency(quote.taxAmount ?? 0, quote.currency || 'EUR')}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text variant="titleLarge" style={styles.totalLabel}>
                {t('quotes.total')}:
              </Text>
              <Text variant="titleLarge" style={styles.totalAmount}>
                {formatCurrency(quote.totalAmount ?? 0, quote.currency || 'EUR')}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {quote.notes && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                {t('quotes.notes')}
              </Text>
              <Text variant="bodyMedium">{quote.notes}</Text>
            </Card.Content>
          </Card>
        )}

        <View style={styles.actions}>
          <Button
            mode="contained"
            icon="download"
            onPress={handleDownloadPDF}
            loading={isDownloading}
            disabled={isDownloading}
            style={styles.button}
          >
            {t('quotes.downloadPDF')}
          </Button>

          {quote.status === 'DRAFT' && (
            <Button
              mode="contained"
              icon="send"
              onPress={handleSendQuote}
              loading={sendQuote.isPending}
              disabled={sendQuote.isPending}
              style={styles.button}
            >
              {t('quotes.sendQuote')}
            </Button>
          )}

          {quote.status === 'SENT' && (
            <>
              <Button
                mode="contained"
                icon="check"
                onPress={handleAcceptQuote}
                loading={acceptQuote.isPending}
                disabled={acceptQuote.isPending}
                style={[styles.button, { backgroundColor: '#34C759' }]}
              >
                {t('quotes.acceptQuote')}
              </Button>
              <Button
                mode="outlined"
                icon="close"
                onPress={handleRejectQuote}
                loading={rejectQuote.isPending}
                disabled={rejectQuote.isPending}
                style={styles.button}
              >
                {t('quotes.rejectQuote')}
              </Button>
            </>
          )}

          {quote.status === 'ACCEPTED' && (
            <Button
              mode="contained"
              icon="swap-horizontal"
              onPress={handleConvertToOrder}
              loading={convertToOrder.isPending}
              disabled={convertToOrder.isPending}
              style={[styles.button, { backgroundColor: '#5856D6' }]}
            >
              {t('quotes.convertToOrder')}
            </Button>
          )}

          {quote.status === 'DRAFT' && (
            <Button
              mode="outlined"
              icon="delete"
              onPress={handleDelete}
              loading={deleteQuote.isPending}
              disabled={deleteQuote.isPending}
              buttonColor="#FF3B30"
              textColor="#FFFFFF"
              style={styles.button}
            >
              {t('common.delete')}
            </Button>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quoteNumber: {
    fontWeight: '600',
  },
  statusChip: {
    marginLeft: 8,
  },
  statusChipText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  content: {
    padding: 16,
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
  secondaryText: {
    color: '#8E8E93',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  label: {
    color: '#8E8E93',
  },
  divider: {
    marginVertical: 12,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  totalLabel: {
    fontWeight: '600',
  },
  totalAmount: {
    fontWeight: '600',
    color: '#007AFF',
  },
  actions: {
    gap: 12,
    marginTop: 8,
    marginBottom: 32,
  },
  button: {
    borderRadius: 8,
  },
});
