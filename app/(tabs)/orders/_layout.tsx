import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function OrdersLayout() {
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
          title: t('orders.title'),
        }} 
      />
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: t('orders.details'),
          headerBackTitle: t('common.back'),
        }} 
      />
      <Stack.Screen 
        name="create" 
        options={{ 
          title: t('orders.newOrder'),
          presentation: 'modal',
        }} 
      />
    </Stack>
  );
}
