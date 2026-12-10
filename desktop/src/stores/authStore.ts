import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile, Device } from '@andrion/shared/types';
import { api } from '../lib/api';

interface AuthState {
  user: UserProfile | null;
  device: Device | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, deviceInfo?: Partial<Device>) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  initializeAuth: () => Promise<void>;
  refreshToken: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      device: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password, deviceInfo) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/login', {
            email,
            password,
            deviceId: deviceInfo?.id || crypto.randomUUID(),
            deviceName: deviceInfo?.name || 'Andrion Desktop',
            platform: deviceInfo?.platform || 'windows',
            capabilities: ['voice', 'notifications', 'background-sync'],
          });

          const { token, user, device } = response.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          set({
            user,
            device,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (email, password, name) => {
        set({ isLoading: true });
        try {
          const response = await api.post('/auth/register', { email, password, name });
          const { token, user } = response.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        delete api.defaults.headers.common['Authorization'];
        set({
          user: null,
          device: null,
          token: null,
          isAuthenticated: false,
        });
      },

      initializeAuth: async () => {
        const token = get().token;
        if (!token) return;

        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        try {
          const response = await api.get('/auth/me');
          set({ user: response.data.user, isAuthenticated: true });
        } catch {
          get().logout();
        }
      },

      refreshToken: async () => {
        try {
          const response = await api.post('/auth/refresh');
          const { token } = response.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          set({ token });
        } catch {
          get().logout();
        }
      },

      updateProfile: async (data) => {
        const response = await api.patch('/user/profile', data);
        set({ user: response.data.user });
      },
    }),
    {
      name: 'andrion-auth',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        device: state.device,
      }),
    }
  )
);