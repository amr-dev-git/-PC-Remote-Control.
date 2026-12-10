import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge } from '../components/ui';
import { Database, Search, Plus, Loader2, Trash2, Brain } from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

interface MemoryEntry {
  id: string;
  type: string;
  content: string;
  importance: number;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
}

export function MemoryPage() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [newMemory, setNewMemory] = useState({ content: '', type: 'fact', importance: 0.7 });

  const { data: memories, isLoading } = useQuery({
    queryKey: ['memories', searchQuery, selectedType],
    queryFn: async () => {
      const params: any = { limit: 100 };
      if (searchQuery) params.q = searchQuery;
      if (selectedType !== 'all') params.types = selectedType;
      const response = await api.get('/memory/search', { params });
      return response.data.memories as MemoryEntry[];
    },
    enabled: !!searchQuery || selectedType !== 'all',
  });

  const { data: allMemories } = useQuery({
    queryKey: ['memories', 'all'],
    queryFn: async () => {
      const response = await api.get('/memory/by-type/fact', { params: { limit: 100 } });
      return response.data.memories as MemoryEntry[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { content: string; type: string; importance: number }) => {
      const response = await api.post('/memory', data);
      return response.data.memory;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memories'] });
      setNewMemory({ content: '', type: 'fact', importance: 0.7 });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/memory/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['memories'] }),
  });

  const types = ['all', 'fact', 'preference', 'task', 'contact', 'event', 'conversation'];

  const getTypeBadge = (type: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'success' | 'warning'> = {
      fact: 'default',
      preference: 'secondary',
      task: 'warning',
      contact: 'success',
      event: 'destructive',
      conversation: 'secondary',
    };
    return <Badge variant={variants[type] || 'default'} className="text-xs">{type}</Badge>;
  };

  const displayMemories = searchQuery || selectedType !== 'all' ? memories : allMemories;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Memory</h1>
          <p className="text-muted-foreground">Long-term memory and knowledge base</p>
        </div>
      </div>

      {/* Add Memory */}
      <Card>
        <CardHeader>
          <CardTitle>Add Memory</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <Input
            label="Content"
            placeholder="What should Andrion remember?"
            value={newMemory.content}
            onChange={(e) => setNewMemory(prev => ({ ...prev, content: e.target.value }))}
            className="md:col-span-2"
          />
          <select
            value={newMemory.type}
            onChange={(e) => setNewMemory(prev => ({ ...prev, type: e.target.value }))}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="fact">Fact</option>
            <option value="preference">Preference</option>
            <option value="task">Task</option>
            <option value="contact">Contact</option>
            <option value="event">Event</option>
          </select>
          <Input
            label="Importance"
            type="number"
            min="0"
            max="1"
            step="0.1"
            value={newMemory.importance}
            onChange={(e) => setNewMemory(prev => ({ ...prev, importance: parseFloat(e.target.value) }))}
          />
          <Button onClick={() => createMutation.mutate(newMemory)} disabled={createMutation.isPending || !newMemory.content.trim()}>
            {createMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus className="mr-2 h-4 w-4" />
                Save
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Search & Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search memories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="flex h-10 w-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {types.map(type => (
                <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Memories List */}
      <Card>
        <CardHeader>
          <CardTitle>Stored Memories ({displayMemories?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="animate-pulse flex items-start gap-3 p-3">
                  <Brain className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : displayMemories?.length === 0 ? (
            <div className="text-center py-12">
              <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No memories found</h3>
              <p className="text-muted-foreground">Add some memories or adjust your search</p>
            </div>
          ) : (
            <div className="space-y-3">
              {displayMemories?.map((memory) => (
                <div key={memory.id} className="flex items-start gap-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <Brain className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm">{memory.content}</p>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {getTypeBadge(memory.type)}
                        <span className="text-xs text-muted-foreground">{Math.round(memory.importance * 100)}%</span>
                        <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(memory.id)} disabled={deleteMutation.isPending}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Created {formatRelativeTime(memory.createdAt)}
                      {memory.expiresAt && ` · Expires ${formatRelativeTime(memory.expiresAt)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}