import axios, { AxiosInstance, AxiosResponse, AxiosRequestConfig, AxiosError } from 'axios';
import {
  APIResponse,
  LoginRequest,
  LoginResponse,
  UserProfile,
  Carrier,
  CarrierListResponse,
  MYGAResponse,
  AnnuitySearchRequest,
  AnnuitySearchResponse,
  AnnuityDetailsRequest,
  AnnuityDetailsResponse,
  SummaryData
} from '../types/api';

class APIService {
  private client: AxiosInstance;
  private baseURL: string;

  constructor() {
    // Use relative URLs when proxy is configured, fallback to absolute URL
    this.baseURL = import.meta.env?.VITE_API_BASE_URL || '';
    
    this.client = axios.create({
      baseURL: this.baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`🔄 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error: AxiosError) => {
        console.error('❌ API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`✅ API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error: AxiosError) => {
        console.error('❌ API Response Error:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          url: error.config?.url,
          message: error.message
        });

        // Handle specific error cases
        if (error.response?.status === 401) {
          // Token expired or invalid
          this.removeToken();
          window.location.href = '/login';
        }

        return Promise.reject(error);
      }
    );
  }

  // Token management
  private getToken(): string | null {
    return localStorage.getItem('arw_token');
  }

  private setToken(token: string): void {
    localStorage.setItem('arw_token', token);
  }

  private removeToken(): void {
    localStorage.removeItem('arw_token');
  }

  // Authentication methods
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response: AxiosResponse<APIResponse<LoginResponse>> = await this.client.post(
      '/api/auth/login',
      credentials
    );
    
    if (response.data.success && response.data.data) {
      this.setToken(response.data.data.token);
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Login failed');
  }

  async logout(): Promise<void> {
    try {
      await this.client.post('/api/auth/logout');
    } finally {
      this.removeToken();
    }
  }

  async verifyToken(): Promise<boolean> {
    try {
      const response: AxiosResponse<APIResponse> = await this.client.get('/api/auth/verify');
      return response.data.success;
    } catch {
      return false;
    }
  }

  async getUserProfile(): Promise<UserProfile> {
    const response: AxiosResponse<APIResponse<UserProfile>> = await this.client.get(
      '/api/auth/profile'
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Failed to get user profile');
  }

  // ARW API methods
  async getCarriers(): Promise<Carrier[]> {
    const response: AxiosResponse<APIResponse<CarrierListResponse>> = await this.client.get(
      '/api/arw/carriers'
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data.data["carrier-list"];
    }
    
    throw new Error(response.data.error || 'Failed to fetch carriers');
  }

  async getMYGARates(params?: {
    limit?: number;
    page?: number;
    nextRate?: boolean;
  }): Promise<MYGAResponse> {
    const queryParams = new URLSearchParams();
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.nextRate !== undefined) queryParams.append('nextRate', params.nextRate.toString());

    const url = `/api/arw/myga-rates${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response: AxiosResponse<APIResponse<MYGAResponse>> = await this.client.get(url);
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Failed to fetch MYGA rates');
  }

  async searchAnnuities(searchCriteria: AnnuitySearchRequest): Promise<AnnuitySearchResponse> {
    const response: AxiosResponse<APIResponse<AnnuitySearchResponse>> = await this.client.post(
      '/api/arw/annuities/search',
      searchCriteria
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Failed to search annuities');
  }

  async getAnnuityDetails(requestData: AnnuityDetailsRequest = {}): Promise<AnnuityDetailsResponse> {
    const response: AxiosResponse<APIResponse<AnnuityDetailsResponse>> = await this.client.post(
      '/api/arw/annuities/details',
      requestData
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Failed to fetch annuity details');
  }

  async getAnnuityDetailsByCarrier(
    carrierCode: string,
    limit: number = 50,
    page: number = 1
  ): Promise<AnnuityDetailsResponse> {
    const response: AxiosResponse<APIResponse<AnnuityDetailsResponse>> = await this.client.get(
      `/api/arw/annuities/details/carrier/${carrierCode}?limit=${limit}&page=${page}`
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Failed to fetch carrier annuity details');
  }

  async getSummary(): Promise<SummaryData> {
    const response: AxiosResponse<APIResponse<SummaryData>> = await this.client.get(
      '/api/arw/summary'
    );
    
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    
    throw new Error(response.data.error || 'Failed to fetch summary data');
  }

  // Health check methods
  async checkServerHealth(): Promise<boolean> {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch {
      return false;
    }
  }

  async checkARWAPIHealth(): Promise<boolean> {
    try {
      const response: AxiosResponse<APIResponse> = await this.client.get('/api/arw/health');
      return response.data.success;
    } catch {
      return false;
    }
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getBaseURL(): string {
    return this.baseURL;
  }
}

// Create and export singleton instance
const apiService = new APIService();
export default apiService;

// Export types for convenience
export type { 
  LoginRequest, 
  LoginResponse, 
  UserProfile,
  AnnuitySearchRequest,
  AnnuityDetailsRequest 
} from '../types/api';