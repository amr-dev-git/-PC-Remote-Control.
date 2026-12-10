import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Server, ServerOff, Cpu, Database, Users, Activity } from 'lucide-react';
import { useServerStore } from '../stores/serverStore';
import { formatRelativeTime } from '../utils/helpers';

interface HealthData {
  status: string;
  database: string;
  ollama: string;
  timestamp: string;
}

interface ModelData {
  models: any[];
  default: string;
}

interface ClientData {
  count: number;
}

export function Dashboard() {
  const { serverStatus, serverUrl, checkServerHealth, checkOllamaHealth, startServer } = useServerStore();

  const { data: health, isLoading: healthLoading, refetch: refetchHealth } = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await fetch(`${serverUrl}/health`);
      return response.json() as Promise<HealthData>;
    },
    enabled: serverStatus === 'running',
    refetchInterval: 30000,
  });

  const { data: models, isLoading: modelsLoading } = useQuery({
    queryKey: ['models'],
    queryFn: async () => {
      const response = await api.get('/llm/models');
      return response.data as ModelData;
    },
    enabled: serverStatus === 'running',
  });

  const { data: clients } = useQuery({
    queryKey: ['clients'],
    queryFn: async () => {
      const response = await api.get('/admin/clients');
      return response.data as ClientData;
    },
    enabled: serverStatus === 'running',
    refetchInterval: 10000,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
      case 'connected':
        return 'success';
      case 'degraded':
      case 'disconnected':
        return 'warning';
      case 'error':
      case 'unhealthy':
        return 'destructive';
      default:
        return 'default';
    }
  };

  const getServerStatusIcon = () => {
    switch (serverStatus) {
      case 'running':
        return <Server className="h-5 w-5 text-green-500" />;
      case 'starting':
        return <Activity className="h-5 w-5 text-yellow-500 animate-spin" />;
      case 'stopping':
        return <Activity className="h-5 w-5 text-orange-500 animate-spin" />;
      case 'error':
        return <ServerOff className="h-5 w-5 text-red-500" />;
      default:
        return <ServerOff className="h-5 w-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Andrion server overview and status</p>
        </div>
        <div className="flex items-center gap-2">
          {getServerStatusIcon()}
          <Button variant="outline" onClick={() => checkServerHealth()} disabled={serverStatus === 'starting' || serverStatus === 'stopping'}>
            Refresh
          </Button>
          {serverStatus === 'stopped' && (
            <Button onClick={startServer} loading={serverStatus === 'starting'}>
              Start Server
            </Button>
          )}
        </div>
      </div>

      {/* Server Status Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Server Status</CardTitle>
            {getServerStatusIcon()}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant={serverStatus === 'running' ? 'success' : serverStatus === 'error' ? 'destructive' : 'secondary'}>
                {serverStatus.charAt(0).toUpperCase() + serverStatus.slice(1)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {serverStatus === 'running' ? 'Server is running normally' : `Server is ${serverStatus}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Database</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant={getStatusColor(health?.database || 'unknown')}>
                {health?.database || 'Unknown'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {health ? `Last checked: ${formatRelativeTime(health.timestamp)}` : 'Not connected'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ollama (LLM)</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              <Badge variant={getStatusColor(health?.ollama || 'unknown')}>
                {health?.ollama || 'Unknown'}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {models?.models ? `${models.models.length} models available` : 'Not connected'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connected Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients?.count || 0}</div>
            <p className="text-xs text-muted-foreground">Active connections</p>
          </CardContent>
        </Card>
      </div>

      {/* System Info */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Overall Status</span>
              <Badge variant={getStatusColor(health?.status || 'unknown')}>
                {health?.status || 'Unknown'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Database</span>
              <Badge variant={getStatusColor(health?.database || 'unknown')}>
                {health?.database || 'Unknown'}
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm">Ollama</span>
              <Badge variant={getStatusColor(health?.ollama || 'unknown')}>
                {health?.ollama || 'Unknown'}
              </Badge>
            </div>
            {health && (
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Last Updated</span>
                <span>{formatRelativeTime(health.timestamp)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Available Models</CardTitle>
          </CardHeader>
          <CardContent>
            {modelsLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-muted animate-pulse rounded" />
                ))}
              </div>
            ) : models?.models.length === 0 ? (
              <p className="text-sm text-muted-foreground">No models installed. Pull a model to get started.</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {models?.models.map((model: any) => (
                  <div key={model.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-accent transition-colors">
                    <div className="flex items-center gap-2">
                      <Cpu className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{model.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {model.size} • {model.quantization} • {model.contextWindow.toLocaleString()} ctx
                        </p>
                      </div>
                    </div>
                    {model.id === models.default && (
                      <Badge variant="default" className="text-xs">Default</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => checkOllamaHealth()}>
            <Cpu className="h-4 w-4 mr-2" />
            Check Ollama
          </Button>
          <Button variant="outline" onClick={() => refetchHealth()}>
            <Activity className="h-4 w-4 mr-2" />
            Refresh Health
          </Button>
          <Button variant="outline">
            <Database className="h-4 w-4 mr-2" />
            View Logs
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}