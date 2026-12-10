import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Avatar, AvatarFallback, AvatarImage, Input } from '../components/ui';
import { MessageSquare, Plus, RefreshCw, Loader2, Send, Bell, Check, X } from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

interface SocialAccount {
  id: string;
  platform: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  isActive: boolean;
}

interface SocialMessage {
  id: string;
  conversationId: string;
  platform: string;
  direction: 'inbound' | 'outbound';
  fromDisplayName: string;
  fromAvatarUrl?: string;
  content: string;
  sentAt: string;
  isRead: boolean;
}

interface SocialNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
}

export function SocialPage() {
  const queryClient = useQueryClient();

  const { data: accounts, isLoading: accountsLoading } = useQuery({
    queryKey: ['socialAccounts'],
    queryFn: async () => {
      const response = await api.get('/social/accounts');
      return response.data.accounts as SocialAccount[];
    },
  });

  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ['socialMessages'],
    queryFn: async () => {
      const response = await api.get('/social/messages', { params: { limit: 50 } });
      return response.data.messages as SocialMessage[];
    },
    refetchInterval: 30000,
  });

  const { data: notifications } = useQuery({
    queryKey: ['socialNotifications'],
    queryFn: async () => {
      const response = await api.get('/social/notifications', { params: { unreadOnly: true, limit: 20 } });
      return response.data.notifications as SocialNotification[];
    },
    refetchInterval: 60000,
  });

  const syncMutation = useMutation({
    mutationFn: async (accountId: string) => {
      const response = await api.post(`/social/accounts/${accountId}/sync`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialMessages'] });
      queryClient.invalidateQueries({ queryKey: ['socialNotifications'] });
    },
  });

  const getPlatformIcon = (platform: string) => {
    const icons: Record<string, React.ReactNode> = {
      twitter: <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>,
      instagram: <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>,
      linkedin: <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>,
    };
    return icons[platform] || <MessageSquare className="h-5 w-5" />;
  };

  const getPlatformColor = (platform: string) => {
    const colors: Record<string, string> = {
      twitter: 'text-blue-500',
      instagram: 'text-pink-500',
      linkedin: 'text-blue-700',
      facebook: 'text-blue-600',
      discord: 'text-purple-500',
      telegram: 'text-blue-400',
      whatsapp: 'text-green-500',
      reddit: 'text-orange-500',
      youtube: 'text-red-500',
      tiktok: 'text-pink-600',
    };
    return colors[platform] || 'text-muted-foreground';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Social Media</h1>
          <p className="text-muted-foreground">Unified inbox and social management</p>
        </div>
        <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['socialMessages'] })}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Connected Accounts */}
      <Card>
        <CardHeader>
          <CardTitle>Connected Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          {accountsLoading ? (
            <div className="flex gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="h-10 w-10 rounded-full bg-muted" />
                  <div className="flex-1">
                    <div className="h-4 w-32 bg-muted rounded" />
                    <div className="h-3 w-24 bg-muted rounded mt-1" />
                  </div>
                  <div className="h-8 w-24 bg-muted rounded" />
                </div>
              ))}
            </div>
          ) : accounts?.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No accounts connected</h3>
              <p className="text-muted-foreground mb-4">Connect your social media accounts to manage them from one place</p>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Connect Account
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {accounts?.map((account) => (
                <div key={account.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                  <div className={getPlatformColor(account.platform)}>
                    {getPlatformIcon(account.platform)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{account.displayName || account.username}</p>
                    <p className="text-sm text-muted-foreground truncate">@{account.username} · {account.platform}</p>
                  </div>
                  <Badge variant={account.isActive ? 'success' : 'secondary'}>
                    {account.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button variant="ghost" size="icon" onClick={() => syncMutation.mutate(account.id)} disabled={syncMutation.isPending}>
                    <RefreshCw className={syncMutation.isPending ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Unified Inbox */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Messages</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {messagesLoading ? (
                <div className="space-y-4 p-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse flex items-start gap-3">
                      <div className="h-10 w-10 rounded-full bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-48 bg-muted rounded" />
                        <div className="h-3 w-64 bg-muted rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : messages?.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No messages yet</p>
                </div>
              ) : (
                <div className="divide-y">
                  {messages?.map((message) => (
                    <div key={message.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10 flex-shrink-0">
                          <AvatarImage src={message.fromAvatarUrl} alt={message.fromDisplayName} />
                          <AvatarFallback>{message.fromDisplayName?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">{message.fromDisplayName}</p>
                            <span className="text-xs text-muted-foreground">{formatRelativeTime(message.sentAt)}</span>
                          </div>
                          <p className="text-sm text-muted-foreground truncate mt-1">{message.content}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-xs">{message.platform}</Badge>
                            {!message.isRead && <span className="h-2 w-2 rounded-full bg-primary" />}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          {/* Notifications */}
          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              {notifications?.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No new notifications</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notifications?.map((notification) => (
                    <div key={notification.id} className="p-3 rounded-lg border hover:bg-accent transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{notification.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">{notification.body}</p>
                        </div>
                        <Badge variant={notification.priority === 'high' || notification.priority === 'urgent' ? 'destructive' : 'secondary'} className="text-xs">
                          {notification.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}