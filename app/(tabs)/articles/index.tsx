import React, { useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Text, Card, Searchbar, FAB, Chip } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useArticles } from '../../../src/hooks/useArticles';
import { Article } from '../../../src/types/api.types';

const UNIT_LABELS: Record<string, string> = {
  PIECE: 'Stk',
  HOUR: 'Std',
  DAY: 'Tag',
  KM: 'km',
  M2: 'm²',
  M3: 'm³',
};

export default function ArticlesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { data, isLoading, refetch } = useArticles();

  const articles = data?.data || [];

  const filteredArticles = articles.filter(article => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      article.name.toLowerCase().includes(query) ||
      article.description?.toLowerCase().includes(query) ||
      article.sku?.toLowerCase().includes(query)
    );
  });

  const renderArticle = ({ item }: { item: Article }) => (
    <Card
      style={styles.card}
      onPress={() => router.push(`/(tabs)/articles/${item.id}`)}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.articleInfo}>
            <Text variant="titleMedium" style={styles.articleName}>
              {item.name}
            </Text>
            {item.description && (
              <Text variant="bodySmall" style={styles.description}>
                {item.description}
              </Text>
            )}
          </View>
          {item.sku && (
            <Chip compact mode="outlined" style={styles.skuChip}>
              {item.sku}
            </Chip>
          )}
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.priceContainer}>
            <Text variant="titleMedium" style={styles.price}>
              {(item.unitPrice ?? 0).toFixed(2)} EUR
            </Text>
            <Text variant="bodySmall" style={styles.unit}>
              pro {UNIT_LABELS[item.unit] || item.unit || 'Stk'}
            </Text>
          </View>
          {(item.taxRate ?? 0) > 0 && (
            <Text variant="bodySmall" style={styles.tax}>
              {item.taxRate}% MwSt.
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
        data={filteredArticles}
        renderItem={renderArticle}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text variant="bodyLarge" style={styles.emptyText}>
              {searchQuery
                ? 'Keine Artikel gefunden'
                : 'Noch keine Artikel erstellt'}
            </Text>
          </View>
        }
      />

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => router.push('/(tabs)/articles/create')}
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
    marginBottom: 12,
  },
  articleInfo: {
    flex: 1,
  },
  articleName: {
    fontWeight: '600',
  },
  description: {
    color: '#8E8E93',
    marginTop: 4,
  },
  skuChip: {
    height: 24,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  price: {
    fontWeight: '700',
    color: '#007AFF',
  },
  unit: {
    color: '#8E8E93',
  },
  tax: {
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
