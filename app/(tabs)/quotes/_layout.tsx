import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function QuotesLayout() {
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
          title: t('quotes.title'),
        }} 
      />
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: t('quotes.details'),
          headerBackTitle: t('common.back'),
        }} 
      />
      <Stack.Screen 
        name="create" 
        options={{ 
          title: t('quotes.newQuote'),
          presentation: 'modal',
        }} 
      />
    </Stack>
  );
}
