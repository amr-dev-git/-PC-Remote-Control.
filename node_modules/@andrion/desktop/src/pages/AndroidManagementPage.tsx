import { useState } from 'react';
import { Loader2, Server, Shield, Mic, Cloud, Settings, LogOut, Home, Device, Laptop, Server as ServerIcon, Phone, Tablet, Tv, IoT, RuggedDevice, Monitor, Album, Media, Command, ShieldCheck, Zap, Palette, Settings as SettingsIcon, Key, Eye, Clipboard, Layout, TrendingUp, BarChart, Users, Folder, FolderOpen, Mail, PhoneCall, Clock, ShieldOff, Info, HelpCircle, Warning, Globe } from 'lucide-react';

export function AndroidManagementPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [view, setView] = useState<'device-list' | 'device-detail'>('device-list');

  const devices = [
    { id: 'android-001', name: 'Samsung Galaxy S23', model: 'SM-S911B', os: 'Android 13', lastSeen: '2 minutes ago', ip: '192.168.1.50', user: 'John Doe', location: 'Office Desk' },
    { id: 'android-002', name: 'Google Pixel 7', model: 'GP-G2G73', os: 'Android 14', lastSeen: '15 minutes ago', ip: '192.168.1.51', user: 'Jane Smith', location: 'Remote' },
    { id: 'android-003', name: 'OnePlus 11', model: 'OP-11RT', os: 'Android 13', lastSeen: '1 hour ago', ip: '192.168.1.52', user: 'Bob Wilson', location: 'Home' },
    { id: 'android-004', name: 'Huawei P50', model: 'HW-P50', os: 'Android 12', lastSeen: '3 hours ago', ip: '192.168.1.53', user: 'Alice Brown', location: 'Café' },
    { id: 'android-005', name: 'Xiaomi 13', model: 'XM-13PRO', os: 'Android 13', lastSeen: '20 minutes ago', ip: '192.168.1.54', user: 'Charlie Davis', location: 'Conference Room' },
  ];

  const deviceDetails = {
    'android-001': {
      name: 'Samsung Galaxy S23',
      model: 'SM-S911B',
      os: 'Android 13',
      owner: 'John Doe',
      location: 'Office Desk',
      ip: '192.168.1.50',
      storage: { total: '128 GB', used: '45 GB (35%)' },
      battery: { level: '87%', status: 'Charging' },
      network: { wifi: 'Connected', cellular: '4G' },
      uptime: '2 days 4 hours',
      lastSeen: '2 minutes ago',
      user: 'John Doe',
    },
    'android-002': {
      name: 'Google Pixel 7',
      model: 'GP-G2G73',
      os: 'Android 14',
      owner: 'Jane Smith',
      location: 'Remote',
      ip: '192.168.1.51',
      storage: { total: '256 GB', used: '120 GB (47%)' },
      battery: { level: '63%', status: 'On Battery' },
      network: { wifi: 'Connected', cellular: '5G' },
      uptime: '5 days 12 hours',
      lastSeen: '15 minutes ago',
      user: 'Jane Smith',
    },
    'android-003': {
      name: 'OnePlus 11',
      model: 'OP-11RT',
      os: 'Android 13',
      owner: 'Bob Wilson',
      location: 'Home',
      ip: '192.168.1.52',
      storage: { total: '256 GB', used: '89 GB (35%)' },
      battery: { level: '92%', status: 'Charging' },
      network: { wifi: 'Connected', cellular: '5G' },
      uptime: '1 day 8 hours',
      lastSeen: '1 hour ago',
      user: 'Bob Wilson',
    },
    'android-004': {
      name: 'Huawei P50',
      model: 'HW-P50',
      os: 'Android 12',
      owner: 'Alice Brown',
      location: 'Café',
      ip: '192.168.1.53',
      storage: { total: '128 GB', used: '67 GB (52%)' },
      battery: { level: '41%', status: 'Low Battery' },
      network: { wifi: 'Connected', cellular: '4G' },
      uptime: '3 days 6 hours',
      lastSeen: '3 hours ago',
      user: 'Alice Brown',
    },
    'android-005': {
      name: 'Xiaomi 13',
      model: 'XM-13PRO',
      os: 'Android 13',
      owner: 'Charlie Davis',
      location: 'Conference Room',
      ip: '192.168.1.54',
      storage: { total: '512 GB', used: '234 GB (46%)' },
      battery: { level: '78%', status: 'On Battery' },
      network: { wifi: 'Connected', cellular: '5G' },
      uptime: '7 days 2 hours',
      lastSeen: '20 minutes ago',
      user: 'Charlie Davis',
    },
  };

  // Simulate loading
  setTimeout(() => setIsLoading(false), 2000);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="h-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex items-center px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Andrion Android Management</h1>
          <Badge variant="secondary" className="hidden sm:inline-flex gap-1">
            <Server className="h-4 w-4" /> Connected
          </Badge>
        </div>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        {isLoading ? (
          <div className="h-96 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-4">Loading Android management dashboard...</span>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Summary Stats */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-card rounded-lg p-4 shadow-sm border">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-primary" />
                  <div>
                    <div className="text-2xl font-bold text-foreground">5</div>
                    <div className="text-sm text-muted-foreground">Android Devices</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Total managed devices</p>
              </div>

              <div className="bg-card rounded-lg p-4 shadow-sm border">
                <div className="flex items-center gap-3">
                  <Mic className="h-5 w-5 text-success" />
                  <div>
                    <div className="text-2xl font-bold text-foreground">3</div>
                    <div className="text-sm text-muted-foreground">Active Calls</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Active voice calls</p>
              </div>

              <div className="bg-card rounded-lg p-4 shadow-sm border">
                <div className="flex items-center gap-3">
                  <Zap className="h-5 w-5 text-warning" />
                  <div>
                    <div className="text-2xl font-bold text-foreground">12</div>
                    <div className="text-sm text-muted-foreground">Pending Updates</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Security updates pending</p>
              </div>
            </div>

            {/* Device List */}
            <div className="lg:col-span-8 space-y-4">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-lg">Android Devices</h2>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setView('device-list')}>
                    <Icon className="h-4 w-4" /> List
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setView('summary')}>
                    <Icon className="h-4 w-4" /> Summary
                  </Button>
                </div>
              </div>

              {view === 'device-list' && (
                <div className="space-y-3">
                  {devices.map((device) => (
                    <div
                      key={device.id}
                      className="bg-card rounded-lg p-4 shadow-sm border cursor-pointer hover:shadow-md transition-shadow select-around"
                      onClick={() => setSelectedDevice(device.id)}
                    >
                      <div className="flex items-center gap-3">
                        <Device className="h-5 w-5 text-primary" />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium">{device.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {device.model} • {device.os}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {device.lastSeen}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {view === 'summary' && (
                <div className="space-y-4">
                  {devices.map((device) => (
                    <div key={device.id} className="bg-card rounded-lg p-4 shadow-sm border">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{device.name}</div>
                          <div className="text-xs text-muted-foreground">{device.model}</div>
                        </div>
                        <div className="text-xs text-muted-foreground">{device.lastSeen}</div>
                      </div>
                      <div className="mt-2 flex gap-3">
                        <div>
                          <div className="text-xs text-muted-foreground">Storage</div>
                          <div className="text-sm">{deviceDetails[device.id].storage.used}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Battery</div>
                          <div className="text-sm">{deviceDetails[device.id].battery.level}</div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Network</div>
                          <div className="text-sm">{deviceDetails[device.id].network.wifi ? 'WiFi' : 'Cellular'}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Panel - Device Details or Controls */}
            <div className="lg:col-span-4 space-y-4">
              {view === 'device-list' ? (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Full Management Controls</h3>
                  <div className="grid grid-cols-2 gap-2">
                    <Button size="sm" onClick={() => setSelectedDevice(devices[0].id)}>
                      View {devices[0].name}
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => console.log('Remote wipe')}>
                      Wipe Device
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <Button size="sm" variant="secondary" onClick={() => console.log('Restart')}>
                      Restart
                    </Button>
                    <Button size="sm" onClick={() => console.log('Lock')}>
                      Lock Device
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <Button size="sm" variant="info" onClick={() => console.log('Screen mirroring')}>
                      <Camera className="mr-1 h-3 w-3" /> Mirror
                    </Button>
                    <Button size="sm" variant="success" onClick={() => console.log('Notification mirroring')}>
                      <Notify className="mr-1 h-3 w-3" /> Notifs
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-3">
                    <Button size="sm" variant="warning" onClick={() => console.log('File transfer')}>
                      <Document className="mr-1 h-3 w-3" /> Transfer
                    </Button>
                    <Button size="sm" variant="primary" onClick={() => console.log('Call management')}>
                      <PhoneCall className="mr-1 h-3 w-3" /> Calls
                    </Button>
                  </div>
                </div>
              ) : if (selectedDevice && deviceDetails[selectedDevice]) {
                <DeviceDetailPanel
                  device={deviceDetails[selectedDevice]}
                  onRemoteControl={() => console.log('Starting remote control...')}
                  onViewStats={() => console.log('Viewing device stats...')}
                  onTakeControl={() => console.log('Taking control...')}
                  onScreenMirror={() => console.log('Starting screen mirroring...')}
                  onNotifyMirror={() => console.log('Starting notification mirroring...')}
                  onFileTransfer={() => console.log('Starting file transfer...')}
                  onCallManage={() => console.log('Starting call management...')}
                />
              } else {
                <div className="p-4 text-muted-foreground text-center">
                  <Info className="h-6 w-6 mx-auto mb-2" />
                  <p>Select a device from the list to view details</p>
                </div>
              }
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

interface DeviceDetailPanelProps {
  device: any;
  onRemoteControl: () => void;
  onViewStats: () => void;
  onTakeControl: () => void;
  onScreenMirror: () => void;
  onNotifyMirror: () => void;
  onFileTransfer: () => void;
  onCallManage: () => void;
}

function DeviceDetailPanel({ device, onRemoteControl, onViewStats, onTakeControl, onScreenMirror, onNotifyMirror, onFileTransfer, onCallManage }: DeviceDetailPanelProps) {
  return (
    <div>
      <h3 className="font-semibold text-lg mb-4">Device: {device.name}</h3>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <div className="text-xs text-muted-foreground mb-1">Owner</div>
          <div className="font-medium">{device.owner}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Location</div>
          <div className="font-medium">{device.location}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">IP Address</div>
          <div className="font-medium">{device.ip}</div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground mb-1">Uptime</div>
          <div className="font-medium">{device.uptime}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-muted/50 rounded-p-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Battery</div>
          <div className="font-medium">{device.battery.level}</div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`bg-primary h-2 rounded-full transition-width duration-500 ${device.battery.level >= 20 ? '' : 'bg-warning'}`}
              style={{ width: `${device.battery.level}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-muted/50 rounded-p-lg p-3">
          <div className="text-xs text-muted-foreground mb-1">Storage</div>
          <div className="font-medium">{device.storage.used}</div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className={`bg-primary h-2 rounded-full transition-width duration-500 ${parseInt(device.storage.total) > 0 ? '' : 'bg-warning'}`}
              style={{ width: `${parseInt(device.storage.used) / parseInt(device.storage.total) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        <Button size="sm" onClick={onRemoteControl} className="col-span-1">
          <Mic className="mr-1 h-3 w-3" /> Remote
        </Button>
        <Button size="sm" onClick={onViewStats} className="col-span-1">
          <BarChart className="mr-1 h-3 w-3" /> Stats
        </Button>
        <Button size="sm" onClick={onTakeControl} className="col-span-1">
          <Key className="mr-1 h-3 w-3" /> Control
        </Button>
        <Button size="sm" variant="info" onClick={onScreenMirror} className="col-span-1">
          <Camera className="mr-1 h-3 w-3" /> Mirror
        </Button>
        <Button size="sm" variant="success" onClick={onNotifyMirror} className="col-span-1">
          <Notify className="mr-1 h-3 w-3" /> Notif.
        </Button>
        <Button size="sm" variant="warning" onClick={onFileTransfer} className="col-span-1">
          <Document className="mr-1 h-3 w-3" /> File
        </Button>
        <Button size="sm" variant="primary" onClick={onCallManage} className="col-span-1">
          <PhoneCall className="mr-1 h-3 w-3" /> Calls
        </Button>
      </div>

      <div className="mt-4 p-3 bg-card rounded-lg">
        <h4 className="font-medium text-sm mb-2">AI Assistant</h4>
        <p className="text-sm text-muted-foreground">
          Andrion AI can help manage this device. Say "Hey Andrion, check battery status" or "Hey Andrion, send notification to {device.name}"
        </p>
      </div>
    </div>
  );
}