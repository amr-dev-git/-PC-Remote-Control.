import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Badge, Avatar, AvatarFallback, AvatarImage, Tabs, TabsContent, TabsList, TabsTrigger, Separator, Label, Switch } from '../components/ui';
import { User, Bell, Key, Server, Database, Zap, Shield, Palette, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { toast, toastSuccess, toastError } from '../hooks/useToast';
import { formatRelativeTime } from '../utils/helpers';

interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  preferences: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface Device {
  id: string;
  name: string;
  platform: string;
  lastActiveAt: string;
  pushToken?: string;
  capabilities: string[];
}

interface ServerConfig {
  ollamaUrl: string;
  agoraAppId: string;
  port: number;
  wsPort: number;
}

export function SettingsPage() {
  const queryClient = useQueryClient();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // User Profile
  const { data: profile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      const response = await api.get('/auth/me');
      return response.data.user as UserProfile;
    },
  });

  // Devices
  const { data: devices } = useQuery({
    queryKey: ['userDevices'],
    queryFn: async () => {
      const response = await api.get('/user/devices');
      return response.data.devices as Device[];
    },
  });

  // Profile Update Mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (data: { name?: string; avatarUrl?: string; preferences?: Record<string, unknown> }) => {
      const response = await api.patch('/user/profile', data);
      return response.data.user as UserProfile;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['userProfile'], data);
      toastSuccess('Profile updated successfully');
    },
    onError: (error: any) => {
      toastError('Failed to update profile', error.response?.data?.message || error.message);
    },
  });

  // Password Change Mutation
  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      // In a real app, this would be a dedicated endpoint
      const response = await api.patch('/user/profile', { password: data.newPassword });
      return response.data;
    },
    onSuccess: () => {
      toastSuccess('Password changed successfully');
    },
    onError: (error: any) => {
      toastError('Failed to change password', error.response?.data?.message || error.message);
    },
  });

  // Device Removal Mutation
  const removeDeviceMutation = useMutation({
    mutationFn: async (deviceId: string) => {
      await api.delete(`/user/devices/${deviceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userDevices'] });
      toastSuccess('Device removed');
    },
    onError: (error: any) => {
      toastError('Failed to remove device', error.response?.data?.message || error.message);
    },
  });

  // Preferences
  const [preferences, setPreferences] = useState({
    theme: 'system' as 'light' | 'dark' | 'system',
    notificationsEnabled: true,
    soundEnabled: true,
    autoStartCalls: false,
    compactMode: false,
    language: 'en',
  });

  const handlePreferenceChange = (key: string, value: any) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    updateProfileMutation.mutate({ preferences: { ...preferences, [key]: value } });
  };

  const handleNameChange = (name: string) => {
    updateProfileMutation.mutate({ name });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your Andrion preferences and configuration</p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Manage your personal information and display settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile?.avatarUrl} alt={profile?.name} />
                  <AvatarFallback className="text-2xl">{profile?.name?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="name">Display Name</Label>
                      <Input
                        id="name"
                        value={profile?.name || ''}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="Enter your name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile?.email || ''}
                        disabled
                        placeholder="you@example.com"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Email cannot be changed</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <Label htmlFor="avatarUrl">Avatar URL</Label>
                <Input
                  id="avatarUrl"
                  value={profile?.avatarUrl || ''}
                  onChange={(e) => updateProfileMutation.mutate({ avatarUrl: e.target.value })}
                  placeholder="https://example.com/avatar.png"
                />
                <p className="text-xs text-muted-foreground mt-1">Link to your profile image (Gravatar, etc.)</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">User ID</dt>
                  <dd className="mt-1 text-sm font-mono text-foreground break-all">{profile?.id}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Member since</dt>
                  <dd className="mt-1 text-sm text-foreground">{profile?.createdAt ? formatRelativeTime(profile.createdAt) : 'Unknown'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Last updated</dt>
                  <dd className="mt-1 text-sm text-foreground">{profile?.updatedAt ? formatRelativeTime(profile.updatedAt) : 'Unknown'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Key className="h-5 w-5" /> Password</CardTitle>
              <CardDescription>Change your account password</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? 'text' : 'password'}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground"
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Must be at least 8 characters</p>
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-[38px] text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
              <Button
                onClick={() => {
                  // Validate and submit
                  toastSuccess('Password change feature coming soon');
                }}
                disabled={changePasswordMutation.isPending}
              >
                {changePasswordMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Changing...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Change Password
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5" /> Security Features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Two-Factor Authentication</h4>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                  </div>
                  <Button variant="outline" size="sm">Enable 2FA</Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Passkeys / WebAuthn</h4>
                    <p className="text-sm text-muted-foreground">Use biometrics or hardware keys to sign in</p>
                  </div>
                  <Button variant="outline" size="sm">Set up Passkey</Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Session Management</h4>
                    <p className="text-sm text-muted-foreground">View and revoke active sessions</p>
                  </div>
                  <Button variant="outline" size="sm">Manage Sessions</Button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">API Keys</h4>
                    <p className="text-sm text-muted-foreground">Manage API access for integrations</p>
                  </div>
                  <Button variant="outline" size="sm">View API Keys</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive"><Shield className="h-5 w-5" /> Danger Zone</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Delete Account</h4>
                <p className="text-sm text-muted-foreground">Permanently delete your account and all data</p>
              </div>
              <Button variant="destructive">Delete Account</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Notification Preferences</CardTitle>
              <CardDescription>Configure how and when you receive notifications</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Push Notifications</h4>
                  <p className="text-sm text-muted-foreground">Receive push notifications on your devices</p>
                </div>
                <Switch
                  checked={preferences.notificationsEnabled}
                  onCheckedChange={(checked) => handlePreferenceChange('notificationsEnabled', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Notification Sounds</h4>
                  <p className="text-sm text-muted-foreground">Play sound when notifications arrive</p>
                </div>
                <Switch
                  checked={preferences.soundEnabled}
                  onCheckedChange={(checked) => handlePreferenceChange('soundEnabled', checked)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Auto-answer Calls</h4>
                  <p className="text-sm text-muted-foreground">Automatically answer incoming calls from trusted contacts</p>
                </div>
                <Switch
                  checked={preferences.autoStartCalls}
                  onCheckedChange={(checked) => handlePreferenceChange('autoStartCalls', checked)}
                />
              </div>

              <Separator />

              <div>
                <Label htmlFor="language">Language</Label>
                <select
                  id="language"
                  value={preferences.language}
                  onChange={(e) => handlePreferenceChange('language', e.target.value)}
                  className="flex h-10 w-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                  <option value="ja">Japanese</option>
                  <option value="ko">Korean</option>
                  <option value="zh">Chinese</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Per-Platform Notification Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Configure notification preferences for each connected social platform</p>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  'twitter', 'instagram', 'linkedin', 'facebook', 'discord',
                  'telegram', 'whatsapp', 'reddit', 'youtube', 'tiktok'
                ].map((platform) => (
                  <div key={platform} className="p-3 rounded-lg border hover:bg-accent transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">{platform}</span>
                      <Switch checked defaultChecked />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Mentions, DMs, replies</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Devices Tab */}
        <TabsContent value="devices" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Server className="h-5 w-5" /> Connected Devices</CardTitle>
              <CardDescription>Manage devices that have access to your Andrion account</CardDescription>
            </CardHeader>
            <CardContent>
              {devices?.length === 0 ? (
                <div className="text-center py-8">
                  <Server className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No devices connected</h3>
                  <p className="text-muted-foreground">Devices will appear here when you log in from the mobile or web app</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {devices?.map((device) => (
                    <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <Server className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{device.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {device.platform} • Last active {formatRelativeTime(device.lastActiveAt)}
                            {device.id === devices?.[0]?.id && ' (Current device)'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {device.capabilities.length > 0 && (
                          <div className="flex gap-1">
                            {device.capabilities.map((cap) => (
                              <Badge key={cap} variant="outline" className="text-xs">{cap}</Badge>
                            ))}
                          </div>
                        )}
                        {device.id !== devices?.[0]?.id && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeDeviceMutation.mutate(device.id)}
                            disabled={removeDeviceMutation.isPending}
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Device Capabilities</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { id: 'push', name: 'Push Notifications', desc: 'Receive real-time notifications' },
                  { id: 'voice', name: 'Voice Calls', desc: 'Make and receive voice/video calls' },
                  { id: 'background', name: 'Background Sync', desc: 'Sync data in background' },
                  { id: 'location', name: 'Location', desc: 'Location-based features' },
                  { id: 'camera', name: 'Camera', desc: 'Photo/video capture' },
                  { id: 'microphone', name: 'Microphone', desc: 'Voice input and calls' },
                ].map((cap) => (
                  <div key={cap.id} className="p-4 border rounded-lg">
                    <h4 className="font-medium">{cap.name}</h4>
                    <p className="text-sm text-muted-foreground">{cap.desc}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Tab */}
        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Palette className="h-5 w-5" /> Theme</CardTitle>
              <CardDescription>Customize the look and feel of Andrion</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Color Theme</Label>
                <div className="grid gap-4 md:grid-cols-3 mt-4">
                  {[
                    { value: 'light', label: 'Light', icon: '☀️' },
                    { value: 'dark', label: 'Dark', icon: '🌙' },
                    { value: 'system', label: 'System', icon: '💻' },
                  ].map((theme) => (
                    <button
                      key={theme.value}
                      onClick={() => handlePreferenceChange('theme', theme.value as any)}
                      className={`relative p-4 border-2 rounded-lg transition-all ${
                        preferences.theme === theme.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="text-3xl mb-2">{theme.icon}</div>
                      <div className="font-medium">{theme.label}</div>
                      {preferences.theme === theme.value && (
                        <div className="absolute top-2 right-2 text-primary">
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Compact Mode</h4>
                  <p className="text-sm text-muted-foreground">Reduce spacing for more content on screen</p>
                </div>
                <Switch
                  checked={preferences.compactMode}
                  onCheckedChange={(checked) => handlePreferenceChange('compactMode', checked)}
                />
              </div>

              <Separator />

              <div>
                <Label htmlFor="accentColor">Accent Color</Label>
                <div className="flex gap-2 mt-2">
                  {['primary', 'blue', 'green', 'purple', 'orange', 'red', 'pink'].map((color) => (
                    <button
                      key={color}
                      className={`h-10 w-10 rounded-full border-2 transition-transform ${
                        color === 'primary' ? 'scale-110 border-primary' : 'border-transparent hover:border-border'
                      }`}
                      style={{ backgroundColor: `var(--${color})` }}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Interface Options</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Show Sidebar by Default</h4>
                  <p className="text-sm text-muted-foreground">Keep navigation visible on large screens</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Animations</h4>
                  <p className="text-sm text-muted-foreground">Enable smooth transitions and animations</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Reduced Motion</h4>
                  <p className="text-sm text-muted-foreground">Minimize motion for accessibility</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Tab */}
        <TabsContent value="advanced" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Database className="h-5 w-5" /> Server Configuration</CardTitle>
              <CardDescription>Configure the Andrion server connection (requires restart)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <Label htmlFor="serverUrl">Server URL</Label>
                  <Input id="serverUrl" value="http://localhost:3000" disabled />
                  <p className="text-xs text-muted-foreground mt-1">Configured via environment variable</p>
                </div>
                <div>
                  <Label htmlFor="wsUrl">WebSocket URL</Label>
                  <Input id="wsUrl" value="ws://localhost:3001" disabled />
                  <p className="text-xs text-muted-foreground mt-1">Configured via environment variable</p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 md:grid-cols-4">
                <div>
                  <Label htmlFor="ollamaUrl">Ollama URL</Label>
                  <Input id="ollamaUrl" value="http://localhost:11434" />
                </div>
                <div>
                  <Label htmlFor="agoraAppId">Agora App ID</Label>
                  <Input id="agoraAppId" type="password" placeholder="Agora App ID" />
                </div>
                <div>
                  <Label htmlFor="httpPort">HTTP Port</Label>
                  <Input id="httpPort" type="number" value="3000" />
                </div>
                <div>
                  <Label htmlFor="wsPort">WebSocket Port</Label>
                  <Input id="wsPort" type="number" value="3001" />
                </div>
              </div>

              <Button variant="outline" onClick={() => toastInfo('Server config changes require restart')}>
                Save Server Config
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5" /> Experimental Features</CardTitle>
              <CardDescription>Enable experimental features (may be unstable)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Voice Activity Detection</h4>
                  <p className="text-sm text-muted-foreground">Automatically detect when you're speaking during calls</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">AI-Generated Summaries</h4>
                  <p className="text-sm text-muted-foreground">Automatically summarize conversations and meetings</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Smart Reply Suggestions</h4>
                  <p className="text-sm text-muted-foreground">Get AI-powered reply suggestions in social messages</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Cross-Platform Sync</h4>
                  <p className="text-sm text-muted-foreground">Sync conversation context across all your devices</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive"><Shield className="h-5 w-5" /> Data Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Export All Data</h4>
                  <p className="text-sm text-muted-foreground">Download a copy of all your Andrion data</p>
                </div>
                <Button variant="outline">Export Data</Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Clear Local Cache</h4>
                  <p className="text-sm text-muted-foreground">Remove cached data to free up space</p>
                </div>
                <Button variant="outline">Clear Cache</Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Reset All Settings</h4>
                  <p className="text-sm text-muted-foreground">Restore all settings to defaults</p>
                </div>
                <Button variant="destructive">Reset Settings</Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>About Andrion</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Version</dt>
                  <dd className="mt-1 text-sm font-mono">1.0.0-beta</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Build</dt>
                  <dd className="mt-1 text-sm font-mono">2026.12.02</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Architecture</dt>
                  <dd className="mt-1 text-sm">Client-Server (Tauri + React)</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">AI Backend</dt>
                  <dd className="mt-1 text-sm">Ollama (Local LLM)</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Voice</dt>
                  <dd className="mt-1 text-sm">Agora RTC</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Database</dt>
                  <dd className="mt-1 text-sm">SQLite (Dev) / PostgreSQL (Prod)</dd>
                </div>
              </dl>
              <div className="pt-4 border-t flex gap-4">
                <Button variant="outline" asChild>
                  <a href="https://github.com/andrion/andrion" target="_blank" rel="noopener noreferrer">GitHub</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://docs.andrion.ai" target="_blank" rel="noopener noreferrer">Documentation</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://discord.gg/andrion" target="_blank" rel="noopener noreferrer">Discord</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}