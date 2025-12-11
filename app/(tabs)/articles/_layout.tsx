import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function ArticlesLayout() {
  const { t } = useTranslation();

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ 
          title: t('articles.title'),
        }} 
      />
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: t('articles.title'),
          headerBackTitle: t('common.back'),
        }} 
      />
      <Stack.Screen 
        name="create" 
        options={{ 
          title: t('articles.newArticle'),
          presentation: 'modal',
        }} 
      />
    </Stack>
  );
}
