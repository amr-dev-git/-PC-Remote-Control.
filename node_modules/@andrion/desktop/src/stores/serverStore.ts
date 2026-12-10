import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

// WebSocket-based server control instead of Tauri invoke
// The Node.js server handles server management via WebSocket messages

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
      // Start the Node.js remote control server
      // In production, this would be started as a background process
      // or via the Tauri sidecar. For standalone PWA, we assume
      // the server is already running or started manually.
      
      // Wait for server to be ready via health check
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
      // Send stop command via WebSocket to the Node.js server
      const ws = new WebSocket(get().wsUrl);
      return new Promise((resolve) => {
        ws.onopen = () => {
          ws.send(JSON.stringify({ type: 'stop-server' }));
          ws.close();
          set({ serverStatus: 'stopped', connectedClients: 0 });
          resolve();
        };
        ws.onclose = () => resolve();
        ws.onerror = () => resolve();
      });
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