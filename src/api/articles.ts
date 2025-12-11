import { apiClient } from './client';
import {
  Article,
  CreateArticleRequest,
  UpdateArticleRequest,
  PaginatedResponse,
  ArticleListParams,
} from '../types/api.types';
import { DEMO_MODE, demoArticles, demoDelay } from './demoData';

// Local storage for demo mode mutations
let localDemoArticles = [...demoArticles];

export const articlesApi = {
  // Get all articles with optional filters
  async getArticles(params?: ArticleListParams): Promise<PaginatedResponse<Article>> {
    if (DEMO_MODE) {
      await demoDelay();
      let filtered = [...localDemoArticles];
      
      if (params?.search) {
        const search = params.search.toLowerCase();
        filtered = filtered.filter(article => 
          article.name.toLowerCase().includes(search) ||
          article.sku?.toLowerCase().includes(search)
        );
      }
      if (params?.isActive !== undefined) {
        filtered = filtered.filter(article => article.isActive === params.isActive);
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
    const response = await apiClient.get<any>('/articles', { params });
    const rawData = response.data?.data ?? response.data;
    const pagination = response.data?.pagination ?? response.data?.meta;
    
    // Convert unitPrice from cents to euros
    const articles = (Array.isArray(rawData) ? rawData : []).map((article: any) => ({
      ...article,
      unitPrice: (article.unitPrice ?? 0) / 100,
    }));
    
    return {
      data: articles,
      meta: pagination,
    };
  },

  // Get single article by ID
  async getArticle(id: string): Promise<Article> {
    if (DEMO_MODE) {
      await demoDelay();
      const article = localDemoArticles.find(a => a.id === id);
      if (!article) throw new Error('Article not found');
      return article;
    }
    const response = await apiClient.get<any>(`/articles/${id}`);
    const rawData = response.data?.data ?? response.data;
    
    // Convert unitPrice from cents to euros
    return {
      ...rawData,
      unitPrice: (rawData.unitPrice ?? 0) / 100,
    };
  },

  // Create new article
  async createArticle(data: CreateArticleRequest): Promise<Article> {
    if (DEMO_MODE) {
      await demoDelay();
      const newArticle: Article = {
        id: `article-${Date.now()}`,
        ...data,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localDemoArticles.unshift(newArticle);
      return newArticle;
    }
    // Convert unitPrice from euros to cents for API
    const apiData = {
      ...data,
      unitPrice: Math.round((data.unitPrice ?? 0) * 100),
    };
    const response = await apiClient.post<any>('/articles', apiData);
    const rawData = response.data?.data ?? response.data;
    return {
      ...rawData,
      unitPrice: (rawData.unitPrice ?? 0) / 100,
    };
  },

  // Update article
  async updateArticle(id: string, data: UpdateArticleRequest): Promise<Article> {
    if (DEMO_MODE) {
      await demoDelay();
      const index = localDemoArticles.findIndex(a => a.id === id);
      if (index === -1) throw new Error('Article not found');
      localDemoArticles[index] = { ...localDemoArticles[index], ...data, updatedAt: new Date().toISOString() };
      return localDemoArticles[index];
    }
    // Convert unitPrice from euros to cents for API if present
    const apiData = {
      ...data,
      ...(data.unitPrice !== undefined && { unitPrice: Math.round(data.unitPrice * 100) }),
    };
    const response = await apiClient.put<any>(`/articles/${id}`, apiData);
    const rawData = response.data?.data ?? response.data;
    return {
      ...rawData,
      unitPrice: (rawData.unitPrice ?? 0) / 100,
    };
  },

  // Delete article
  async deleteArticle(id: string): Promise<void> {
    if (DEMO_MODE) {
      await demoDelay();
      localDemoArticles = localDemoArticles.filter(a => a.id !== id);
      return;
    }
    await apiClient.delete(`/articles/${id}`);
  },
};
