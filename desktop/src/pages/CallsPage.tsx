import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Badge, Avatar, AvatarFallback, AvatarImage } from '../components/ui';
import { Phone, PhoneOff, Video, VideoOff, Mic, MicOff, Loader2, UserPlus } from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

interface Call {
  id: string;
  direction: 'incoming' | 'outgoing';
  state: string;
  remoteUserId?: string;
  remoteUserName?: string;
  remoteAvatarUrl?: string;
  channelName: string;
  token: string;
  startedAt: string;
  connectedAt?: string;
  endedAt?: string;
  duration?: number;
}

export function CallsPage() {
  const queryClient = useQueryClient();

  const { data: callsData, isLoading } = useQuery({
    queryKey: ['calls'],
    queryFn: async () => {
      const response = await api.get('/calls');
      return response.data as { active: Call[]; history: Call[] };
    },
    refetchInterval: 5000,
  });

  const createCallMutation = useMutation({
    mutationFn: async (data: { remoteUserId: string; remoteUserName: string; isVideo?: boolean }) => {
      const response = await api.post('/calls', { direction: 'outgoing', ...data });
      return response.data.call as Call;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calls'] }),
  });

  const [callInput, setCallInput] = useState({ userId: '', userName: '', isVideo: false });

  const handleCall = (call: Call) => {
    // In a real app, this would open the call window with Agora RTC
    console.log('Joining call:', call);
    window.open(`/call/${call.id}`, '_blank', 'width=600,height=800');
  };

  const getStateBadge = (state: string) => {
    switch (state) {
      case 'connected': return <Badge variant="success"><Mic className="h-3 w-3 mr-1" /> Connected</Badge>;
      case 'connecting': return <Badge variant="warning"><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Connecting</Badge>;
      case 'incoming': return <Badge variant="default"><Phone className="h-3 w-3 mr-1" /> Incoming</Badge>;
      case 'outgoing': return <Badge variant="default"><Phone className="h-3 w-3 mr-1" /> Outgoing</Badge>;
      case 'ended': return <Badge variant="secondary"><PhoneOff className="h-3 w-3 mr-1" /> Ended</Badge>;
      case 'failed': return <Badge variant="destructive"><PhoneOff className="h-3 w-3 mr-1" /> Failed</Badge>;
      default: return <Badge variant="secondary">{state}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Calls</h1>
          <p className="text-muted-foreground">Manage voice and video calls</p>
        </div>
      </div>

      {/* New Call Form */}
      <Card>
        <CardHeader>
          <CardTitle>Start New Call</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <Input
            label="User ID"
            placeholder="Enter user UUID"
            value={callInput.userId}
            onChange={(e) => setCallInput(prev => ({ ...prev, userId: e.target.value }))}
          />
          <Input
            label="User Name"
            placeholder="Display name"
            value={callInput.userName}
            onChange={(e) => setCallInput(prev => ({ ...prev, userName: e.target.value }))}
          />
          <div className="flex items-end">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={callInput.isVideo}
                onChange={(e) => setCallInput(prev => ({ ...prev, isVideo: e.target.checked }))}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="text-sm">Video Call</span>
            </label>
          </div>
          <Button 
            onClick={() => createCallMutation.mutate(callInput)} 
            disabled={createCallMutation.isPending || !callInput.userId || !callInput.userName}
            className="h-10"
          >
            {createCallMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Calling...
              </>
            ) : (
              <>
                {callInput.isVideo ? <Video className="mr-2 h-4 w-4" /> : <Phone className="mr-2 h-4 w-4" />}
                Call
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Active Calls */}
      {callsData?.active.length && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Active Calls</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {callsData.active.map((call) => (
              <Card key={call.id} className="border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={call.remoteAvatarUrl} alt={call.remoteUserName} />
                        <AvatarFallback>{call.remoteUserName?.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{call.remoteUserName || 'Unknown'}</p>
                        <p className="text-sm text-muted-foreground">{call.direction === 'incoming' ? 'Incoming' : 'Outgoing'}</p>
                      </div>
                    </div>
                    {getStateBadge(call.state)}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{formatRelativeTime(call.startedAt)}</span>
                      {call.connectedAt && (
                        <>
                          <span>·</span>
                          <span>Connected {formatRelativeTime(call.connectedAt)}</span>
                        </>
                      )}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleCall(call)}
                      className="gap-1"
                    >
                      {call.state === 'connected' ? (
                        <>
                          <Mic className="h-4 w-4" />
                          Join
                        </>
                      ) : (
                        <>
                          <Phone className="h-4 w-4" />
                          Answer
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Call History */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Call History</h2>
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Contact</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Direction</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Duration</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {callsData?.history.slice(0, 20).map((call) => (
                    <tr key={call.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={call.remoteAvatarUrl} alt={call.remoteUserName} />
                            <AvatarFallback>{call.remoteUserName?.charAt(0).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <span className="font-medium">{call.remoteUserName || 'Unknown'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={call.direction === 'incoming' ? 'default' : 'secondary'}>
                          {call.direction === 'incoming' ? (
                            <Phone className="h-3 w-3 mr-1" />
                          ) : (
                            <Phone className="h-3 w-3 mr-1" />
                          )}
                          {call.direction.charAt(0).toUpperCase() + call.direction.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {getStateBadge(call.state)}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {call.duration ? `${Math.floor(call.duration / 60)}:${(call.duration % 60).toString().padStart(2, '0')}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatRelativeTime(call.startedAt)}
                      </td>
                    </tr>
                  ))}
                  {!callsData?.history.length && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        No call history yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}