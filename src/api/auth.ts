import axios from 'axios';
import { apiClient, clearSession } from './client';
import { LoginRequest, RegisterRequest, Session } from '../types/api.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEMO_MODE, demoSession, demoDelay } from './demoData';

const AUTH_BASE_URL = 'https://www.simpleinvoice.at/api/auth';

// Store cookies manually since React Native doesn't expose set-cookie headers well
let authCookies: string = '';

// Separate axios instance for auth endpoints (not under /api/v1)
const authClient = axios.create({
  baseURL: AUTH_BASE_URL,
  timeout: 30000,
  headers: {
    'Accept': '*/*',
    'Accept-Language': 'de-DE,de;q=0.9,en;q=0.8',
  },
  withCredentials: true,
});

// Get CSRF token from NextAuth - this also sets the csrf cookie
const getCsrfToken = async (): Promise<string> => {
  try {
    console.log('Fetching CSRF token...');
    
    // Clear old cookies before getting new CSRF token
    authCookies = '';
    await AsyncStorage.removeItem('auth-cookies');
    
    const response = await authClient.get('/csrf');
    console.log('CSRF response:', response.data);
    
    // Try to get cookies from response headers
    const setCookieHeader = response.headers['set-cookie'];
    if (setCookieHeader) {
      console.log('Got set-cookie header:', setCookieHeader);
      
      // Parse cookies - handle both array and comma-separated string formats
      const parseCookies = (cookies: string | string[]): string => {
        const cookieList: string[] = [];
        const items = Array.isArray(cookies) ? cookies : [cookies];
        
        for (const item of items) {
          // Split by ", " followed by a cookie name (handles __Host-, __Secure- prefixes)
          // Use a more robust regex that matches cookie names with prefixes
          const parts = item.split(/,\s*(?=(?:__Host-|__Secure-)?[a-zA-Z][\w.-]*=)/);
          for (const part of parts) {
            // Extract just the cookie name=value part (before first ;)
            const cookieValue = part.split(';')[0].trim();
            if (cookieValue && cookieValue.includes('=')) {
              cookieList.push(cookieValue);
            }
          }
        }
        return cookieList.join('; ');
      };
      
      authCookies = parseCookies(setCookieHeader);
      console.log('Parsed cookies:', authCookies);
      await AsyncStorage.setItem('auth-cookies', authCookies);
    }
    
    return response.data.csrfToken;
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
    throw error;
  }
};

// Add cookies to requests
authClient.interceptors.request.use(
  async (config) => {
    try {
      // Load cookies from storage if not in memory
      if (!authCookies) {
        const stored = await AsyncStorage.getItem('auth-cookies');
        if (stored) authCookies = stored;
      }
      if (authCookies && config.headers) {
        config.headers.Cookie = authCookies;
        console.log('Sending request with cookies:', authCookies);
      }
    } catch (error) {
      console.error('Error setting cookies:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Save cookies from response
authClient.interceptors.response.use(
  async (response) => {
    const setCookie = response.headers['set-cookie'];
    if (setCookie) {
      console.log('Response set-cookie:', setCookie);
      if (Array.isArray(setCookie)) {
        // Merge with existing cookies
        const newCookies = setCookie.map(c => c.split(';')[0]).join('; ');
        authCookies = authCookies ? `${authCookies}; ${newCookies}` : newCookies;
      }
      await AsyncStorage.setItem('auth-cookies', authCookies);
      // Also save as session cookie for API client
      await AsyncStorage.setItem('session-cookie', authCookies);
    }
    return response;
  },
  (error) => Promise.reject(error)
);

export const authApi = {
  // Sign in
  async login(data: LoginRequest): Promise<Session> {
    if (DEMO_MODE) {
      await demoDelay();
      // Accept any credentials in demo mode
      return demoSession;
    }
    
    // First, get CSRF token from NextAuth
    const csrf = await getCsrfToken();
    console.log('Got CSRF token:', csrf);
    
    // NextAuth credentials signin expects form data with csrfToken
    const formData = new URLSearchParams();
    formData.append('csrfToken', csrf);
    formData.append('email', data.email);
    formData.append('password', data.password);
    formData.append('json', 'true');
    formData.append('callbackUrl', 'https://www.simpleinvoice.at');
    
    console.log('Sending login request for:', data.email);
    
    try {
      const response = await authClient.post('/callback/credentials', formData.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        // Don't throw on redirects - NextAuth might redirect
        maxRedirects: 0,
        validateStatus: (status) => status < 500,
      });
      
      console.log('Login response status:', response.status);
      console.log('Login response data:', response.data);
      console.log('Login response headers:', response.headers);
      
      // Check if login was successful
      if (response.status >= 400) {
        throw new Error(response.data?.error || 'Login fehlgeschlagen');
      }
    } catch (error: any) {
      // NextAuth often redirects on success/failure
      if (error.response) {
        console.log('Login error response:', error.response.status, error.response.data);
      }
      // If it's a redirect (302), that might actually be success
      if (error.response?.status === 302) {
        console.log('Got redirect, checking session...');
      } else if (error.code !== 'ERR_FR_TOO_MANY_REDIRECTS') {
        throw error;
      }
    }
    
    // After login attempt, get the session to verify
    const session = await authApi.getSession();
    console.log('Session after login:', session);
    
    if (!session?.user) {
      throw new Error('Login fehlgeschlagen - keine Session erhalten');
    }
    return session;
  },

  // Register new user
  async register(data: RegisterRequest): Promise<Session> {
    if (DEMO_MODE) {
      await demoDelay();
      return {
        user: {
          id: 'demo-new-user',
          email: data.email,
          name: data.name,
          tenantId: 'demo-tenant-1',
        },
      };
    }
    
    // First, get CSRF token
    const csrf = await getCsrfToken();
    
    // Register endpoint - this might be a custom API route
    const response = await authClient.post<Session>('/register', {
      ...data,
      csrfToken: csrf,
    });
    return response.data;
  },

  // Get current session
  async getSession(): Promise<Session | null> {
    if (DEMO_MODE) {
      await demoDelay(200);
      const isLoggedIn = await AsyncStorage.getItem('demo-logged-in');
      return isLoggedIn ? demoSession : null;
    }
    try {
      const response = await authClient.get<Session>('/session');
      return response.data;
    } catch (error) {
      return null;
    }
  },

  // Sign out
  async logout(): Promise<void> {
    if (DEMO_MODE) {
      await demoDelay(200);
      await AsyncStorage.removeItem('demo-logged-in');
      return;
    }
    try {
      await authClient.post('/signout');
    } finally {
      await clearSession();
    }
  },

  // Get account deletion status
  async getAccountDeletionStatus(): Promise<{ isScheduledForDeletion: boolean; scheduledForDeletionAt: string | null }> {
    const response = await apiClient.get('/account');
    return response.data.data;
  },

  // Schedule account for deletion (30 days)
  async scheduleAccountDeletion(password: string): Promise<{ message: string; scheduledForDeletionAt: string }> {
    const response = await apiClient.delete('/account', { data: { password } });
    return response.data.data;
  },

  // Cancel scheduled account deletion
  async cancelAccountDeletion(): Promise<{ message: string }> {
    const response = await apiClient.patch('/account', { action: 'cancel' });
    return response.data.data;
  },
};
