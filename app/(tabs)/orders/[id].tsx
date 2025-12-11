import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, ActivityIndicator, Chip, Card, Divider, DataTable, Portal, Modal, TextInput, List } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { 
  useOrder, 
  useOrderDeliveries,
  useDeleteOrder, 
  useStartOrder, 
  useCancelOrder,
  useRecordDelivery,
  useCreateInvoiceFromOrder 
} from '../../../src/hooks/useOrders';
import { OrderStatus, OrderLineItem, DeliveryItem } from '../../../src/types/api.types';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ordersApi } from '../../../src/api/orders';

const STATUS_COLORS: Record<OrderStatus, string> = {
  DRAFT: '#8E8E93',
  IN_PROGRESS: '#007AFF',
  PARTIALLY_COMPLETED: '#FF9500',
  COMPLETED: '#34C759',
  CANCELLED: '#FF3B30',
  INVOICED: '#5856D6',
};

export default function OrderDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [selectedLineItem, setSelectedLineItem] = useState<OrderLineItem | null>(null);
  const [deliveryQuantity, setDeliveryQuantity] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');

  const { data: order, isLoading } = useOrder(id);
  const { data: deliveriesData } = useOrderDeliveries(id);
  const deleteOrder = useDeleteOrder();
  const startOrder = useStartOrder();
  const cancelOrder = useCancelOrder();
  const recordDelivery = useRecordDelivery();
  const createInvoice = useCreateInvoiceFromOrder();

  const deliveries = deliveriesData || [];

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

  const handleDownloadPDF = async () => {
    try {
      setIsDownloading(true);
      const pdfUrl = ordersApi.getOrderPdfUrl(id);
      
      const fileName = `order-${order?.orderNumber || 'download'}.pdf`;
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
          dialogTitle: t('orders.sharePDF'),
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

  const handleStartOrder = () => {
    Alert.alert(
      t('orders.startOrder'),
      t('orders.startConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              await startOrder.mutateAsync(id);
              Alert.alert(t('common.success'), t('orders.startSuccess'));
            } catch (error) {
              Alert.alert(t('common.error'), t('orders.startError'));
            }
          },
        },
      ]
    );
  };

  const handleCancelOrder = () => {
    Alert.alert(
      t('orders.cancelOrder'),
      t('orders.cancelConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelOrder.mutateAsync(id);
              Alert.alert(t('common.success'), t('orders.cancelSuccess'));
            } catch (error) {
              Alert.alert(t('common.error'), t('orders.cancelError'));
            }
          },
        },
      ]
    );
  };

  const openDeliveryModal = (lineItem: OrderLineItem) => {
    setSelectedLineItem(lineItem);
    setDeliveryQuantity('');
    setDeliveryNote('');
    setShowDeliveryModal(true);
  };

  const handleRecordDelivery = async () => {
    if (!selectedLineItem) return;
    
    const quantity = parseFloat(deliveryQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert(t('common.error'), t('orders.invalidQuantity'));
      return;
    }

    try {
      await recordDelivery.mutateAsync({
        id,
        data: {
          deliveredItems: [{
            lineItemId: selectedLineItem.id || '',
            quantity,
          }],
          notes: deliveryNote || undefined,
        },
      });
      setShowDeliveryModal(false);
      Alert.alert(t('common.success'), t('orders.deliveryRecorded'));
    } catch (error) {
      Alert.alert(t('common.error'), t('orders.deliveryError'));
    }
  };

  const handleCreateInvoice = () => {
    if (!order) return;
    
    // Determine if this is a partial or final invoice
    const uninvoicedItems = (order.lineItems || [])
      .filter(item => (item.quantity || 0) > (item.invoicedQuantity || 0));
    
    const allItemsFullyInvoiced = uninvoicedItems.every(
      item => (item.quantity || 0) - (item.invoicedQuantity || 0) === (item.quantity || 0)
    );
    
    // If some items already invoiced, this is partial; if first invoice covering all, it's final
    const hasAnyInvoicedItems = (order.lineItems || []).some(item => (item.invoicedQuantity || 0) > 0);
    const invoiceType: 'partial' | 'final' = hasAnyInvoicedItems ? 'partial' : 'final';
    
    Alert.alert(
      t('orders.createInvoice'),
      t('orders.createInvoiceConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: async () => {
            try {
              // Collect all uninvoiced items
              const lineItems = uninvoicedItems.map(item => ({
                lineItemId: item.id || '',
                quantity: (item.quantity || 0) - (item.invoicedQuantity || 0),
              }));
              
              const result = await createInvoice.mutateAsync({
                id,
                data: { 
                  type: invoiceType,
                  lineItems,
                },
              });
              Alert.alert(t('common.success'), t('orders.invoiceCreated'));
              if (result?.invoice?.id) {
                router.push(`/invoices/${result.invoice.id}`);
              }
            } catch (error) {
              Alert.alert(t('common.error'), t('orders.invoiceError'));
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      t('common.delete'),
      t('orders.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteOrder.mutateAsync(id);
              Alert.alert(t('common.success'), t('orders.deleteSuccess'));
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

  if (!order) {
    return (
      <View style={styles.container}>
        <Text>{t('orders.notFound')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text variant="headlineMedium" style={styles.orderNumber}>
            {order.orderNumber}
          </Text>
          <Chip
            mode="flat"
            style={[styles.statusChip, { backgroundColor: STATUS_COLORS[order.status] || '#8E8E93' }]}
            textStyle={styles.statusChipText}
          >
            {getStatusLabel(order.status)}
          </Chip>
        </View>
      </View>

      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.client')}
            </Text>
            <Text variant="titleSmall">{order.client?.name}</Text>
            {order.client?.email && (
              <Text variant="bodySmall" style={styles.secondaryText}>
                {order.client.email}
              </Text>
            )}
            {order.client?.address && (
              <Text variant="bodySmall" style={styles.secondaryText}>
                {order.client.address}
              </Text>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.details')}
            </Text>
            <View style={styles.infoRow}>
              <Text variant="bodyMedium" style={styles.label}>
                {t('orders.orderDate')}:
              </Text>
              <Text variant="bodyMedium">{formatDate(order.orderDate)}</Text>
            </View>
            {order.deliveryDate && (
              <View style={styles.infoRow}>
                <Text variant="bodyMedium" style={styles.label}>
                  {t('orders.deliveryDate')}:
                </Text>
                <Text variant="bodyMedium">{formatDate(order.deliveryDate)}</Text>
              </View>
            )}
            {order.quoteId && (
              <View style={styles.infoRow}>
                <Text variant="bodyMedium" style={styles.label}>
                  {t('orders.fromQuote')}:
                </Text>
                <Text variant="bodyMedium" style={styles.link}>{order.quoteNumber || order.quoteId}</Text>
              </View>
            )}
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              {t('orders.lineItems')}
            </Text>
            <DataTable>
              <DataTable.Header>
                <DataTable.Title>{t('articles.description')}</DataTable.Title>
                <DataTable.Title numeric>{t('orders.qty')}</DataTable.Title>
                <DataTable.Title numeric>{t('orders.delivered')}</DataTable.Title>
                <DataTable.Title numeric>{t('orders.price')}</DataTable.Title>
              </DataTable.Header>

              {(order.lineItems || []).map((item, index) => (
                <DataTable.Row 
                  key={index}
                  onPress={() => (order.status === 'IN_PROGRESS' || order.status === 'PARTIALLY_COMPLETED') && openDeliveryModal(item)}
                >
                  <DataTable.Cell>{item.description || ''}</DataTable.Cell>
                  <DataTable.Cell numeric>
                    {item.quantity ?? 0}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    {item.deliveredQuantity ?? 0}
                  </DataTable.Cell>
                  <DataTable.Cell numeric>
                    {formatCurrency(item.unitPrice ?? 0, order.currency || 'EUR')}
                  </DataTable.Cell>
                </DataTable.Row>
              ))}
            </DataTable>

            <Divider style={styles.divider} />

            <View style={styles.totalsRow}>
              <Text variant="bodyMedium">{t('orders.subtotal')}:</Text>
              <Text variant="bodyMedium">
                {formatCurrency(order.subtotal ?? 0, order.currency || 'EUR')}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text variant="bodyMedium">
                {t('orders.tax')} ({order.taxRate ?? 0}%):
              </Text>
              <Text variant="bodyMedium">
                {formatCurrency(order.taxAmount ?? 0, order.currency || 'EUR')}
              </Text>
            </View>
            <View style={styles.totalsRow}>
              <Text variant="titleLarge" style={styles.totalLabel}>
                {t('orders.total')}:
              </Text>
              <Text variant="titleLarge" style={styles.totalAmount}>
                {formatCurrency(order.totalAmount ?? 0, order.currency || 'EUR')}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {deliveries.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                {t('orders.deliveries')}
              </Text>
              {deliveries.map((delivery, index) => (
                <View key={index} style={styles.deliveryItem}>
                  <Text variant="bodyMedium">{formatDate(delivery.deliveryDate)}</Text>
                  <Text variant="bodySmall" style={styles.secondaryText}>
                    {delivery.deliveredItems?.map((item: DeliveryItem) => `${item.quantity}x`).join(', ')}
                  </Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {order.notes && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                {t('orders.notes')}
              </Text>
              <Text variant="bodyMedium">{order.notes}</Text>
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
            {t('orders.downloadPDF')}
          </Button>

          {order.status === 'DRAFT' && (
            <Button
              mode="contained"
              icon="play"
              onPress={handleStartOrder}
              loading={startOrder.isPending}
              disabled={startOrder.isPending}
              style={[styles.button, { backgroundColor: '#007AFF' }]}
            >
              {t('orders.startOrder')}
            </Button>
          )}

          {(order.status === 'IN_PROGRESS' || order.status === 'PARTIALLY_COMPLETED') && (
            <>
              <Text variant="bodySmall" style={styles.deliveryHint}>
                {t('orders.deliveryHint')}
              </Text>
              <Button
                mode="contained"
                icon="file-document"
                onPress={handleCreateInvoice}
                loading={createInvoice.isPending}
                disabled={createInvoice.isPending}
                style={[styles.button, { backgroundColor: '#5856D6' }]}
              >
                {t('orders.createInvoice')}
              </Button>
              <Button
                mode="outlined"
                icon="cancel"
                onPress={handleCancelOrder}
                loading={cancelOrder.isPending}
                disabled={cancelOrder.isPending}
                style={styles.button}
              >
                {t('orders.cancelOrder')}
              </Button>
            </>
          )}

          {order.status === 'COMPLETED' && (
            <Button
              mode="contained"
              icon="file-document"
              onPress={handleCreateInvoice}
              loading={createInvoice.isPending}
              disabled={createInvoice.isPending}
              style={[styles.button, { backgroundColor: '#5856D6' }]}
            >
              {t('orders.createInvoice')}
            </Button>
          )}

          {order.status === 'DRAFT' && (
            <Button
              mode="outlined"
              icon="delete"
              onPress={handleDelete}
              loading={deleteOrder.isPending}
              disabled={deleteOrder.isPending}
              buttonColor="#FF3B30"
              textColor="#FFFFFF"
              style={styles.button}
            >
              {t('common.delete')}
            </Button>
          )}
        </View>
      </View>

      <Portal>
        <Modal
          visible={showDeliveryModal}
          onDismiss={() => setShowDeliveryModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            {t('orders.recordDelivery')}
          </Text>
          {selectedLineItem && (
            <View style={styles.modalContent}>
              <Text variant="bodyMedium" style={styles.modalSubtitle}>
                {selectedLineItem.description}
              </Text>
              <Text variant="bodySmall" style={styles.secondaryText}>
                {t('orders.remaining')}: {(selectedLineItem.quantity ?? 0) - (selectedLineItem.deliveredQuantity ?? 0)}
              </Text>
              
              <TextInput
                mode="outlined"
                label={t('orders.deliveryQuantity')}
                value={deliveryQuantity}
                onChangeText={setDeliveryQuantity}
                keyboardType="decimal-pad"
                style={styles.modalInput}
              />
              
              <TextInput
                mode="outlined"
                label={t('orders.deliveryNote')}
                value={deliveryNote}
                onChangeText={setDeliveryNote}
                multiline
                numberOfLines={2}
                style={styles.modalInput}
              />
              
              <View style={styles.modalButtons}>
                <Button
                  mode="outlined"
                  onPress={() => setShowDeliveryModal(false)}
                  style={styles.modalButton}
                >
                  {t('common.cancel')}
                </Button>
                <Button
                  mode="contained"
                  onPress={handleRecordDelivery}
                  loading={recordDelivery.isPending}
                  disabled={recordDelivery.isPending}
                  style={styles.modalButton}
                >
                  {t('orders.record')}
                </Button>
              </View>
            </View>
          )}
        </Modal>
      </Portal>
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
  orderNumber: {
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
  link: {
    color: '#007AFF',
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
  deliveryItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  actions: {
    gap: 12,
    marginTop: 8,
    marginBottom: 32,
  },
  button: {
    borderRadius: 8,
  },
  deliveryHint: {
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  modalContent: {},
  modalSubtitle: {
    marginBottom: 4,
  },
  modalInput: {
    marginTop: 12,
    backgroundColor: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    minWidth: 100,
  },
});
