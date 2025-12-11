import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

export default function InvoicesLayout() {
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
          title: t('invoices.title'),
        }} 
      />
      <Stack.Screen 
        name="[id]" 
        options={{ 
          title: t('invoices.details'),
          headerBackTitle: t('common.back'),
        }} 
      />
      <Stack.Screen 
        name="create" 
        options={{ 
          title: t('invoices.newInvoice'),
          presentation: 'modal',
        }} 
      />
    </Stack>
  );
}
