import { apiClient } from './client';
import {
  Client,
  CreateClientRequest,
  UpdateClientRequest,
  PaginatedResponse,
  ClientListParams,
} from '../types/api.types';
import { DEMO_MODE, demoClients, demoDelay } from './demoData';

// Local storage for demo mode mutations
let localDemoClients = [...demoClients];

export const clientsApi = {
  // Get all clients with optional filters
  async getClients(params?: ClientListParams): Promise<PaginatedResponse<Client>> {
    if (DEMO_MODE) {
      await demoDelay();
      let filtered = [...localDemoClients];
      
      if (params?.search) {
        const search = params.search.toLowerCase();
        filtered = filtered.filter(client => 
          client.name.toLowerCase().includes(search) ||
          client.email?.toLowerCase().includes(search)
        );
      }
      
      return {
        data: filtered,
        meta: {
          total: filtered.length,
          page: params?.page || 1,
          limit: params?.limit || 10,
          totalPages: Math.ceil(filtered.length / (params?.limit || 10)),
        },
      };
    }
    const response = await apiClient.get<any>('/clients', { params });
    const rawData = response.data?.data ?? response.data;
    const pagination = response.data?.pagination ?? response.data?.meta;
    
    return {
      data: Array.isArray(rawData) ? rawData : [],
      meta: pagination,
    };
  },

  // Get single client by ID with invoices
  async getClient(id: string): Promise<Client> {
    if (DEMO_MODE) {
      await demoDelay();
      const client = localDemoClients.find(c => c.id === id);
      if (!client) throw new Error('Client not found');
      return client;
    }
    const response = await apiClient.get<any>(`/clients/${id}`);
    return response.data?.data ?? response.data;
  },

  // Create new client
  async createClient(data: CreateClientRequest): Promise<Client> {
    if (DEMO_MODE) {
      await demoDelay();
      const newClient: Client = {
        id: `client-${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localDemoClients.unshift(newClient);
      return newClient;
    }
    const response = await apiClient.post<any>('/clients', data);
    return response.data?.data ?? response.data;
  },

  // Update client
  async updateClient(id: string, data: UpdateClientRequest): Promise<Client> {
    if (DEMO_MODE) {
      await demoDelay();
      const index = localDemoClients.findIndex(c => c.id === id);
      if (index === -1) throw new Error('Client not found');
      localDemoClients[index] = { ...localDemoClients[index], ...data, updatedAt: new Date().toISOString() };
      return localDemoClients[index];
    }
    const response = await apiClient.put<any>(`/clients/${id}`, data);
    return response.data?.data ?? response.data;
  },

  // Delete client (will fail if client has invoices)
  async deleteClient(id: string): Promise<void> {
    if (DEMO_MODE) {
      await demoDelay();
      localDemoClients = localDemoClients.filter(c => c.id !== id);
      return;
    }
    await apiClient.delete(`/clients/${id}`);
  },
};
