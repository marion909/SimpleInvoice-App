import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Text, Button, Surface, Divider, List, Card, Portal, Modal, TextInput } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import i18n from '../../src/i18n';
import { useAuth } from '../../src/contexts/AuthContext';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { authApi } from '../../src/api/auth';

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);
  
  // Account deletion state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionStatus, setDeletionStatus] = useState<{
    isScheduledForDeletion: boolean;
    scheduledForDeletionAt: string | null;
  } | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);

  // Load deletion status on mount
  useEffect(() => {
    loadDeletionStatus();
  }, []);

  const loadDeletionStatus = async () => {
    try {
      setLoadingStatus(true);
      const status = await authApi.getAccountDeletionStatus();
      setDeletionStatus(status);
    } catch (error) {
      console.error('Error loading deletion status:', error);
    } finally {
      setLoadingStatus(false);
    }
  };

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

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      Alert.alert(t('common.error'), t('settings.enterPasswordToConfirm'));
      return;
    }

    try {
      setIsDeleting(true);
      await authApi.scheduleAccountDeletion(deletePassword);
      setShowDeleteModal(false);
      setDeletePassword('');
      Alert.alert(t('common.success'), t('settings.deleteAccountSuccess'));
      await logout();
      router.replace('/(auth)/login');
    } catch (error: any) {
      const message = error.response?.status === 401 
        ? t('settings.invalidPassword')
        : t('settings.deleteAccountError');
      Alert.alert(t('common.error'), message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDeletion = async () => {
    try {
      await authApi.cancelAccountDeletion();
      Alert.alert(t('common.success'), t('settings.cancelDeletionSuccess'));
      await loadDeletionStatus();
    } catch (error) {
      Alert.alert(t('common.error'), t('settings.deleteAccountError'));
    }
  };

  const formatDeletionDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(currentLanguage, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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

        {/* Account Deletion Section */}
        {loadingStatus ? (
          <ActivityIndicator style={{ marginTop: 16 }} />
        ) : deletionStatus?.isScheduledForDeletion ? (
          <Card style={styles.deletionWarningCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.deletionWarningTitle}>
                ⚠️ {t('settings.deleteAccountScheduled')}
              </Text>
              <Text variant="bodyMedium" style={styles.deletionWarningText}>
                {t('settings.deleteAccountScheduledDescription')}: {formatDeletionDate(deletionStatus.scheduledForDeletionAt!)}
              </Text>
            </Card.Content>
            <Card.Actions>
              <Button 
                mode="contained"
                onPress={handleCancelDeletion}
                buttonColor="#007AFF"
              >
                {t('settings.cancelDeletion')}
              </Button>
            </Card.Actions>
          </Card>
        ) : (
          <Button 
            mode="text" 
            onPress={() => setShowDeleteModal(true)}
            icon="account-remove"
            textColor="#FF3B30"
            style={styles.deleteButton}
          >
            {t('settings.deleteAccount')}
          </Button>
        )}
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

        {/* Delete Account Modal */}
        <Modal
          visible={showDeleteModal}
          onDismiss={() => {
            setShowDeleteModal(false);
            setDeletePassword('');
          }}
          contentContainerStyle={styles.modal}
        >
          <Text variant="titleLarge" style={styles.modalTitle}>
            {t('settings.deleteAccountTitle')}
          </Text>
          <Text variant="bodyMedium" style={styles.deleteConfirmText}>
            {t('settings.deleteAccountConfirm')}
          </Text>
          <TextInput
            label={t('auth.password')}
            value={deletePassword}
            onChangeText={setDeletePassword}
            secureTextEntry
            mode="outlined"
            style={styles.passwordInput}
            left={<TextInput.Icon icon="lock" />}
          />
          <View style={styles.modalButtons}>
            <Button 
              onPress={() => {
                setShowDeleteModal(false);
                setDeletePassword('');
              }}
              style={styles.modalButton}
            >
              {t('common.cancel')}
            </Button>
            <Button 
              mode="contained"
              onPress={handleDeleteAccount}
              buttonColor="#FF3B30"
              loading={isDeleting}
              disabled={isDeleting || !deletePassword}
              style={styles.modalButton}
            >
              {t('common.delete')}
            </Button>
          </View>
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
  deleteButton: {
    marginTop: 8,
  },
  deletionWarningCard: {
    marginTop: 16,
    backgroundColor: '#FFF3CD',
    borderColor: '#FFCC00',
    borderWidth: 1,
  },
  deletionWarningTitle: {
    color: '#856404',
    fontWeight: '600',
    marginBottom: 8,
  },
  deletionWarningText: {
    color: '#856404',
  },
  deleteConfirmText: {
    marginBottom: 16,
    color: '#666',
  },
  passwordInput: {
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  modalButton: {
    minWidth: 100,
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
