import { create } from 'zustand';
import { invoke } from '@tauri-apps/api/core';

type ServerStatus = 'stopped' | 'starting' | 'running' | 'stopping' | 'error';

interface ServerStore {
  serverStatus: ServerStatus;
  serverUrl: string;
  wsUrl: string;
  ollamaStatus: 'unknown' | 'connected' | 'disconnected' | 'error';
  connectedClients: number;
  startServer: () => Promise<void>;
  stopServer: () => Promise<void>;
  checkServerHealth: () => Promise<void>;
  checkOllamaHealth: () => Promise<void>;
}

export const useServerStore = create<ServerStore>((set, get) => ({
  serverStatus: 'stopped',
  serverUrl: 'http://localhost:3000',
  wsUrl: 'ws://localhost:3001',
  ollamaStatus: 'unknown',
  connectedClients: 0,

  startServer: async () => {
    set({ serverStatus: 'starting' });
    try {
      // In Tauri, we'd start the server as a sidecar process
      // For now, assume it's started externally or via sidecar
      await invoke('start_server');
      
      // Wait for server to be ready
      let attempts = 0;
      while (attempts < 30) {
        try {
          const response = await fetch(`${get().serverUrl}/health`);
          if (response.ok) {
            set({ serverStatus: 'running' });
            get().checkOllamaHealth();
            return;
          }
        } catch {}
        await new Promise(r => setTimeout(r, 1000));
        attempts++;
      }
      throw new Error('Server failed to start');
    } catch (error) {
      set({ serverStatus: 'error' });
      throw error;
    }
  },

  stopServer: async () => {
    set({ serverStatus: 'stopping' });
    try {
      await invoke('stop_server');
      set({ serverStatus: 'stopped', connectedClients: 0 });
    } catch (error) {
      set({ serverStatus: 'error' });
      throw error;
    }
  },

  checkServerHealth: async () => {
    try {
      const response = await fetch(`${get().serverUrl}/health`);
      const data = await response.json();
      
      if (data.status === 'healthy') {
        set({ serverStatus: 'running' });
      } else {
        set({ serverStatus: 'error' });
      }
      
      // Get connected clients count via API
      try {
        const clientsResponse = await fetch(`${get().serverUrl}/api/admin/clients`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('andrion-auth')?.token}` }
        });
        if (clientsResponse.ok) {
          const clientsData = await clientsResponse.json();
          set({ connectedClients: clientsData.count || 0 });
        }
      } catch {}
    } catch {
      set({ serverStatus: 'stopped' });
    }
  },

  checkOllamaHealth: async () => {
    try {
      const response = await fetch(`${get().serverUrl}/api/llm/models`);
      if (response.ok) {
        set({ ollamaStatus: 'connected' });
      } else {
        set({ ollamaStatus: 'disconnected' });
      }
    } catch {
      set({ ollamaStatus: 'error' });
    }
  },
}));