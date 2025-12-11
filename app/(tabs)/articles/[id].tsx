import React from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Card, Button, ActivityIndicator, Divider, Chip } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useArticle, useDeleteArticle } from '../../../src/hooks/useArticles';

const UNIT_LABELS: Record<string, string> = {
  PIECE: 'Stück',
  HOUR: 'Stunde',
  DAY: 'Tag',
  KM: 'Kilometer',
  M2: 'Quadratmeter',
  M3: 'Kubikmeter',
};

export default function ArticleDetailScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  
  const { data: article, isLoading } = useArticle(id);
  const deleteArticle = useDeleteArticle();

  const handleDelete = () => {
    Alert.alert(
      'Artikel löschen',
      'Möchten Sie diesen Artikel wirklich löschen?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteArticle.mutateAsync(id);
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

  if (!article) {
    return (
      <View style={styles.loading}>
        <Text>Artikel nicht gefunden</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <Text variant="headlineSmall" style={styles.name}>
                {article.name}
              </Text>
              {article.sku && (
                <Chip mode="outlined" style={styles.skuChip}>
                  SKU: {article.sku}
                </Chip>
              )}
            </View>
          </View>

          {article.description && (
            <>
              <Divider style={styles.divider} />
              <View style={styles.section}>
                <Text variant="titleSmall" style={styles.sectionTitle}>
                  Beschreibung
                </Text>
                <Text style={styles.description}>{article.description}</Text>
              </View>
            </>
          )}

          <Divider style={styles.divider} />

          <View style={styles.section}>
            <Text variant="titleSmall" style={styles.sectionTitle}>
              Preisinformationen
            </Text>
            <View style={styles.priceCard}>
              <Text variant="displaySmall" style={styles.price}>
                {(article.unitPrice ?? 0).toFixed(2)} EUR
              </Text>
              <Text variant="bodyLarge" style={styles.unit}>
                pro {UNIT_LABELS[article.unit] || article.unit || 'Stück'}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Einheit:</Text>
              <Text style={styles.value}>{UNIT_LABELS[article.unit] || article.unit || 'Stück'}</Text>
            </View>

            {(article.taxRate ?? 0) > 0 && (
              <View style={styles.row}>
                <Text style={styles.label}>Steuersatz:</Text>
                <Text style={styles.value}>{article.taxRate ?? 0}%</Text>
              </View>
            )}
          </View>
        </Card.Content>
      </Card>

      <View style={styles.actions}>
        <Button
          mode="contained"
          icon="pencil"
          onPress={() => router.push(`/(tabs)/articles/${id}/edit`)}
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
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  name: {
    fontWeight: '700',
    flex: 1,
  },
  skuChip: {
    height: 28,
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
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#3C3C43',
  },
  priceCard: {
    backgroundColor: '#F9F9F9',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  price: {
    fontWeight: '700',
    color: '#007AFF',
  },
  unit: {
    color: '#8E8E93',
    marginTop: 4,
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
