import { apiClient } from './client';
import { Settings, UpdateSettingsRequest } from '../types/api.types';

export const settingsApi = {
  // Get all settings
  async getSettings(): Promise<Settings> {
    const response = await apiClient.get<{ success: boolean; data: Settings }>('/settings');
    return response.data.data;
  },

  // Update settings
  async updateSettings(data: UpdateSettingsRequest): Promise<Settings> {
    const response = await apiClient.put<{ success: boolean; data: Settings }>('/settings', data);
    return response.data.data;
  },

  // Upload logo or stamp image
  async uploadImage(file: FormData): Promise<{ url: string }> {
    const response = await apiClient.post<{ success: boolean; data: { url: string } }>('/settings/upload', file, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  },

  // Send test email
  async sendTestEmail(email: string): Promise<{ message: string }> {
    const response = await apiClient.post<{ success: boolean; message: string }>('/settings/test-email', { email });
    return { message: response.data.message };
  },

  // Get API tokens
  async getApiTokens(): Promise<Array<{ id: string; name: string; token: string; createdAt: string }>> {
    const response = await apiClient.get<{ success: boolean; data: Array<{ id: string; name: string; token: string; createdAt: string }> }>('/settings/api-tokens');
    return response.data.data;
  },

  // Create API token
  async createApiToken(name: string): Promise<{ id: string; name: string; token: string }> {
    const response = await apiClient.post<{ success: boolean; data: { id: string; name: string; token: string } }>('/settings/api-tokens', { name });
    return response.data.data;
  },

  // Delete API token
  async deleteApiToken(id: string): Promise<void> {
    await apiClient.delete(`/settings/api-tokens/${id}`);
  },
};
