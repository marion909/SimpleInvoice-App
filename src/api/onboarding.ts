import { apiClient } from './client';
import {
  OnboardingRequest,
  OnboardingStatus,
  Settings,
} from '../types/api.types';

export const onboardingApi = {
  // Get onboarding status
  async getStatus(): Promise<OnboardingStatus> {
    const response = await apiClient.get<any>('/onboarding/complete');
    const rawData = response.data?.data ?? response.data;
    return {
      isOnboarded: rawData?.isOnboarded ?? false,
    };
  },

  // Complete onboarding
  async complete(data: OnboardingRequest): Promise<Settings> {
    const response = await apiClient.post<any>('/onboarding/complete', data);
    const rawData = response.data?.data ?? response.data;
    return rawData;
  },
};
