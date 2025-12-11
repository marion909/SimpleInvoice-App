import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError } from '../types/api.types';
import { DEMO_MODE } from './demoData';

const API_BASE_URL = 'https://www.simpleinvoice.at/api/v1';

// Create axios instance
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Accept-Language': 'de-DE,de;q=0.9,en;q=0.8',
    'Origin': 'https://www.simpleinvoice.at',
    'Referer': 'https://www.simpleinvoice.at/',
  },
  withCredentials: true, // Important for cookie-based sessions
});

// Store for subscription limit modal callback
let subscriptionLimitCallback: (() => void) | null = null;

export const setSubscriptionLimitCallback = (callback: () => void) => {
  subscriptionLimitCallback = callback;
};

// Request interceptor - Add session token if available
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const sessionCookie = await AsyncStorage.getItem('session-cookie');
      if (sessionCookie && config.headers) {
        config.headers.Cookie = sessionCookie;
      }
    } catch (error) {
      console.error('Error getting session cookie:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and save session cookies
apiClient.interceptors.response.use(
  async (response) => {
    // Save session cookie if present in response headers
    const setCookie = response.headers['set-cookie'];
    if (setCookie && Array.isArray(setCookie)) {
      try {
        // Look for both possible session cookie names
        const sessionCookie = setCookie.find((cookie) => 
          cookie.startsWith('__Secure-authjs.session-token') ||
          cookie.startsWith('next-auth.session-token') ||
          cookie.startsWith('authjs.session-token')
        );
        if (sessionCookie) {
          console.log('Saving session cookie:', sessionCookie.substring(0, 50) + '...');
          await AsyncStorage.setItem('session-cookie', sessionCookie);
        }
      } catch (error) {
        console.error('Error saving session cookie:', error);
      }
    }
    return response;
  },
  async (error: AxiosError<ApiError>) => {
    if (error.response) {
      const { status, data } = error.response;
      
      // Log full error details
      console.log('API Error - Status:', status);
      console.log('API Error - Data:', JSON.stringify(data, null, 2));
      console.log('API Error - Headers:', JSON.stringify(error.response.headers, null, 2));

      // Handle 402 - Subscription Limit Reached
      if (status === 402) {
        if (subscriptionLimitCallback) {
          subscriptionLimitCallback();
        }
      }

      // Handle 401 - Unauthorized (session expired)
      if (status === 401) {
        try {
          await AsyncStorage.removeItem('session-cookie');
        } catch (e) {
          console.error('Error clearing session:', e);
        }
      }

      // Extract error message from various response formats
      let errorMessage = 'An error occurred';
      if (typeof data === 'object' && data !== null) {
        const anyData = data as any;
        // Handle validation errors with fieldErrors
        if (anyData.error?.details?.fieldErrors) {
          const fieldErrors = anyData.error.details.fieldErrors;
          const errorMessages = Object.entries(fieldErrors)
            .map(([field, errors]) => `${field}: ${(errors as string[]).join(', ')}`)
            .join('; ');
          errorMessage = `Validierungsfehler: ${errorMessages}`;
          console.log('Field errors:', JSON.stringify(fieldErrors, null, 2));
        } else if (anyData.error?.details?.formErrors?.length > 0) {
          errorMessage = anyData.error.details.formErrors.join(', ');
        } else {
          errorMessage = anyData.message || anyData.error?.message || anyData.error || errorMessage;
        }
      } else if (typeof data === 'string') {
        errorMessage = data;
      }

      // Return formatted error
      return Promise.reject({
        message: errorMessage,
        code: (data as any)?.code,
        statusCode: status,
        details: data,
      } as ApiError);
    }

    // Network or other errors
    return Promise.reject({
      message: error.message || 'Network error',
      statusCode: 0,
    } as ApiError);
  }
);

// Utility functions
export const clearSession = async () => {
  try {
    await AsyncStorage.removeItem('session-cookie');
  } catch (error) {
    console.error('Error clearing session:', error);
  }
};

export const hasSession = async (): Promise<boolean> => {
  try {
    if (DEMO_MODE) {
      const demoLoggedIn = await AsyncStorage.getItem('demo-logged-in');
      return !!demoLoggedIn;
    }
    const sessionCookie = await AsyncStorage.getItem('session-cookie');
    return !!sessionCookie;
  } catch (error) {
    console.error('Error checking session:', error);
    return false;
  }
};
