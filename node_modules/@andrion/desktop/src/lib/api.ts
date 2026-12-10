import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { getServerUrl } from '../utils/helpers';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: `${getServerUrl()}/api`,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for auth
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('andrion-auth')?.token;
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshResponse = await axios.post(`${getServerUrl()}/api/auth/refresh`, {}, {
              headers: { Authorization: `Bearer ${localStorage.getItem('andrion-auth')?.token}` }
            });
            const newToken = refreshResponse.data.token;
            const authData = JSON.parse(localStorage.getItem('andrion-auth') || '{}');
            authData.token = newToken;
            localStorage.setItem('andrion-auth', JSON.stringify(authData));
            
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return this.client(originalRequest);
          } catch {
            // Refresh failed, redirect to login
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  get(url: string, config?: any) {
    return this.client.get(url, config);
  }

  post(url: string, data?: any, config?: any) {
    return this.client.post(url, data, config);
  }

  patch(url: string, data?: any, config?: any) {
    return this.client.patch(url, data, config);
  }

  put(url: string, data?: any, config?: any) {
    return this.client.put(url, data, config);
  }

  delete(url: string, config?: any) {
    return this.client.delete(url, config);
  }

  setBaseUrl(url: string) {
    this.client.defaults.baseURL = `${url}/api`;
  }

  getClient() {
    return this.client;
  }
}

export const api = new ApiClient();