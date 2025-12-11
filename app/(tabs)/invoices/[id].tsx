import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, Platform } from 'react-native';
import { Text, Button, ActivityIndicator, Chip, Card, Divider, DataTable } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useInvoice, useDeleteInvoice, useSendInvoice, useCancelInvoice, useMarkInvoiceAsPaid } from '../../../src/hooks/useInvoices';
import { InvoiceStatus } from '../../../src/types/api.types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { invoicesApi } from '../../../src/api/invoices';

const STATUS_COLORS: Record<InvoiceStatus, string> = {
  DRAFT: '#8E8E93',
  SENT: '#007AFF',
  PAID: '#34C759',
  OVERDUE: '#FF3B30',
  CANCELLED: '#FF9500',
};

export default function InvoiceDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: invoice, isLoading, refetch } = useInvoice(id);
  const deleteInvoice = useDeleteInvoice();
  const sendInvoice = useSendInvoice();
  const cancelInvoice = useCancelInvoice();
  const markAsPaid = useMarkInvoiceAsPaid();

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
      const pdfUrl = invoicesApi.getInvoicePdfUrl(id);
      
      const fileName = `invoice-${invoice?.invoiceNumber || 'download'}.pdf`;
      const fileUri = FileSystem.cacheDirectory + fileName;
      
      // Get session cookie for authentication
      const sessionCookie = await AsyncStorage.getItem('session-cookie');
      
      console.log('Downloading PDF from:', pdfUrl);
      console.log('Session cookie:', sessionCookie ? 'present' : 'missing');
      
      // Download with authentication headers
      const downloadResult = await FileSystem.downloadAsync(pdfUrl, fileUri, {
        headers: sessionCookie ? { Cookie: sessionCookie } : undefined,
      });
      
      console.log('Download result:', downloadResult);
      
      if (downloadResult.status !== 200) {
        throw new Error(`Download failed with status ${downloadResult.status}`);
      }

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadResult.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Rechnung teilen',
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

  const handleSendInvoice = () => {
    Alert.alert(
      t('invoices.sendInvoice'),
      'Rechnung wirklich per E-Mail versenden?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.send'),
          onPress: async () => {
            try {
              await sendInvoice.mutateAsync(id);
              await refetch();
              Alert.alert(t('common.success'), t('invoices.sendSuccess'));
            } catch (error) {
              Alert.alert(t('common.error'), t('invoices.sendError'));
            }
          },
        },
      ]
    );
  };

  const handleCancelInvoice = () => {
    Alert.alert(
      t('invoices.cancelInvoice'),
      'Rechnung wirklich stornieren?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelInvoice.mutateAsync(id);
              await refetch();
              Alert.alert(t('common.success'), 'Rechnung storniert');
            } catch (error) {
              Alert.alert(t('common.error'), 'Fehler beim Stornieren');
            }
          },
        },
      ]
    );
  };

  const handleMarkAsPaid = () => {
    if (!invoice) return;
    
    Alert.alert(
      t('invoices.markAsPaid'),
      t('invoices.markAsPaidConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              await markAsPaid.mutateAsync({ 
                id, 
                totalAmount: invoice.totalAmount ?? 0 
              });
              await refetch();
              Alert.alert(t('common.success'), t('invoices.markAsPaidSuccess'));
            } catch (error) {
              console.error('Mark as paid error:', error);
              Alert.alert(t('common.error'), t('invoices.markAsPaidError'));
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      t('common.delete'),
      t('invoices.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteInvoice.mutateAsync(id);
              Alert.alert(t('common.success'), t('invoices.deleteSuccess'));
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

  if (!invoice) {
    return (
      <View style={styles.container}>
        <Text>Rechnung nicht gefunden</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text variant="headlineMedium" style={styles.invoiceNumber}>
            {invoice.invoiceNumber}
          </Text>
          <Chip
            mode="flat"
            style={[styles.statusChip, { backgroundColor: STATUS_COLORS[invoice.status] || '#8E8E93' }]}
            textStyle={styles.statusChipText}
          >
            {t(`invoices.${(invoice.status || 'DRAFT').toLowerCase()}`)}
          </Chip>
        </View>
      </View>

      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('invoices.client')}
            </Text>
            <Text variant="titleSmall">{invoice.client?.name}</Text>
            {invoice.client?.email && (
              <Text variant="bodySmall" style={styles.secondaryText}>
                {invoice.client.email}
              </Text>
            )}
            {invoice.client?.address && (
              <Text variant="bodySmall" style={styles.secondaryText}>
                {invoice.client.address}
              </Text>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('invoices.details')}
            </Text>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                {t('invoices.date')}:
              </Text>
              <Text variant="bodyMedium">{formatDate(invoice.issueDate)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                {t('invoices.dueDate')}:
              </Text>
              <Text variant="bodyMedium">{formatDate(invoice.dueDate)}</Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('invoices.lineItems')}
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>{t('articles.description')}</DataTable.Title>
                <DataTable.Title numeric>Menge</DataTable.Title>
                <DataTable.Title numeric>Preis</DataTable.Title>
              </DataTable.Header>

              {(invoice.lineItems || []).map((item, index) => (
                <DataTable.Row key={index}>
                  <DataTable.Cell>{item.description || ''}</DataTable.Cell>
                  <DataTable.Cell numeric>
                    {item.quantity ?? 0} {item.unit || ''}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    {formatCurrency(item.unitPrice ?? 0, invoice.currency || 'EUR')}
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>

            <Divider style={styles.divider} />

            <View style={styles.totalsRow}>
              <Text variant="bodyMedium">{t('invoices.subtotal')}:</Text>
              <Text variant="bodyMedium">
                {formatCurrency(invoice.subtotal ?? 0, invoice.currency || 'EUR')}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text variant="bodyMedium">
                {t('invoices.tax')} ({invoice.taxRate ?? 0}%):
              </Text>
              <Text variant="bodyMedium">
                {formatCurrency(invoice.taxAmount ?? 0, invoice.currency || 'EUR')}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text variant="titleLarge" style={styles.totalLabel}>
                {t('invoices.total')}:
              </Text>
              <Text variant="titleLarge" style={styles.totalAmount}>
                {formatCurrency(invoice.totalAmount ?? 0, invoice.currency || 'EUR')}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {invoice.notes && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                {t('invoices.notes')}
              </Text>
              <Text variant="bodyMedium">{invoice.notes}</Text>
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
            {t('invoices.downloadPDF')}
          </Button>

          {invoice.status === 'DRAFT' && (
            <Button
              mode="contained"
              icon="send"
              onPress={handleSendInvoice}
              loading={sendInvoice.isPending}
              disabled={sendInvoice.isPending}
              style={styles.button}
            >
              {t('invoices.sendInvoice')}
            </Button>
          )}

          {(invoice.status === 'SENT' || invoice.status === 'OVERDUE') && (
            <>
              <Button
                mode="contained"
                icon="check-circle"
                onPress={handleMarkAsPaid}
                loading={markAsPaid.isPending}
                disabled={markAsPaid.isPending}
                style={[styles.button, { backgroundColor: '#34C759' }]}
              >
                {t('invoices.markAsPaid')}
              </Button>
              <Button
                mode="outlined"
                icon="cancel"
                onPress={handleCancelInvoice}
                loading={cancelInvoice.isPending}
                disabled={cancelInvoice.isPending}
                style={styles.button}
              >
                {t('invoices.cancelInvoice')}
              </Button>
            </>
          )}

          <Button
            mode="outlined"
            icon="delete"
            onPress={handleDelete}
            loading={deleteInvoice.isPending}
            disabled={deleteInvoice.isPending}
            buttonColor="#FF3B30"
            textColor="#FFFFFF"
            style={styles.button}
          >
            {t('common.delete')}
          </Button>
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
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#007AFF',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  invoiceNumber: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  statusChip: {
    marginLeft: 12,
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
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  label: {
    color: '#8E8E93',
  },
  secondaryText: {
    color: '#8E8E93',
    marginTop: 4,
  },
  divider: {
    marginVertical: 12,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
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
    paddingVertical: 6,
  },
});