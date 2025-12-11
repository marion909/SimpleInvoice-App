import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Text, Button, Surface, Divider, List, Card, Portal, Modal } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import i18n from '../../src/i18n';
import { useAuth } from '../../src/contexts/AuthContext';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setCurrentLanguage(lang);
    setShowLanguageModal(false);
  };

  const getLanguageName = () => {
    switch (currentLanguage) {
      case 'de': return 'Deutsch';
      case 'en': return 'English';
      case 'sr': return 'Српски';
      default: return 'Deutsch';
    }
  };

  const handleLogout = () => {
    Alert.alert(
      t('settings.logout'),
      'Möchten Sie sich wirklich abmelden?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('settings.logout'),
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const openWebsite = async () => {
    await WebBrowser.openBrowserAsync('https://www.simpleinvoice.at');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text variant="headlineMedium" style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text variant="headlineSmall" style={styles.title}>
          {user?.name}
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          {user?.email}
        </Text>
      </View>

      <View style={styles.content}>
        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('settings.company')}
          </Text>
          <View style={styles.infoRow}>
            <Text variant="bodyMedium" style={styles.label}>
              {t('auth.name')}:
            </Text>
            <Text variant="bodyMedium">{user?.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text variant="bodyMedium" style={styles.label}>
              {t('auth.email')}:
            </Text>
            <Text variant="bodyMedium">{user?.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text variant="bodyMedium" style={styles.label}>
              {t('auth.companyName')}:
            </Text>
            <Text variant="bodyMedium">{user?.companyName}</Text>
          </View>
        </Surface>

        <Card style={styles.card}>
          <List.Item
            title={t('settings.language')}
            description={getLanguageName()}
            left={props => <List.Icon {...props} icon="translate" />}
            right={props => <List.Icon {...props} icon="chevron-right" />}
            onPress={() => setShowLanguageModal(true)}
          />
          <Divider />
          <List.Item
            title="Website"
            description="simpleinvoice.at"
            left={props => <List.Icon {...props} icon="web" />}
            right={props => <List.Icon {...props} icon="open-in-new" />}
            onPress={openWebsite}
          />
          <Divider />
          <List.Item
            title="Version"
            description="1.0.0"
            left={props => <List.Icon {...props} icon="information-outline" />}
          />
        </Card>

        <Button 
          mode="contained" 
          onPress={handleLogout}
          icon="logout"
          buttonColor="#FF3B30"
          style={styles.logoutButton}
        >
          {t('auth.logout')}
        </Button>
      </View>

      <Portal>
        <Modal
          visible={showLanguageModal}
          onDismiss={() => setShowLanguageModal(false)}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            {t('settings.language')}
          </Text>
          <List.Item
            title="Deutsch"
            left={props => <List.Icon {...props} icon={currentLanguage === 'de' ? 'check' : 'blank'} />}
            onPress={() => changeLanguage('de')}
          />
          <List.Item
            title="English"
            left={props => <List.Icon {...props} icon={currentLanguage === 'en' ? 'check' : 'blank'} />}
            onPress={() => changeLanguage('en')}
          />
          <List.Item
            title="Српски"
            left={props => <List.Icon {...props} icon={currentLanguage === 'sr' ? 'check' : 'blank'} />}
            onPress={() => changeLanguage('sr')}
          />
          <Button onPress={() => setShowLanguageModal(false)}>
            {t('common.close')}
          </Button>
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
  header: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  title: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  section: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  card: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  label: {
    color: '#8E8E93',
  },
  logoutButton: {
    marginTop: 16,
    paddingVertical: 6,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 12,
  },
  modalTitle: {
    marginBottom: 16,
    fontWeight: '600',
  },
});
