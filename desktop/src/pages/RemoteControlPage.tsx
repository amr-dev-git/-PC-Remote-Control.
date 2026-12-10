import { useState, useEffect, useRef } from 'react';
import { Loader2, Server, Shield, Mic, Cloud, Settings, LogOut, Home, Device, Laptop, Server as ServerIcon, Phone, Tablet, Tv, IoT, RuggedDevice, Monitor, Album, Media, Command, ShieldCheck, Zap, Palette, Settings as SettingsIcon, Key, Eye, Clipboard, Layout, TrendingUp, BarChart, Users, Folder, FolderOpen, Mail, PhoneCall, Clock, ShieldOff, Info, HelpCircle, Warning, Globe } from 'lucide-react';

export function RemoteControlPage() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [serverRunning, setServerRunning] = useState(false);
  const [serverUrl, setServerUrl] = useState<string>('ws://localhost:3000');
  const [statusMessage, setStatusMessage] = useState<string>('Initializing...');
  const [batteryLevel, setBatteryLevel] = useState<number>(0);
  const [signalStrength, setSignalStrength] = useState<number>(100);
  
  // WebSocket ref
  const wsRef = useRef<WebSocket | null>(null);
  
  // Canvas ref for screen display
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [screenImage, setScreenImage] = useState<string>(''); // base64 data URI
  
  // Virtual trackpad state
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [mouseDown, setMouseDown] = useState(false);
  const [keyboardInput, setKeyboardInput] = useState<string>('');

  // Check if Node.js server is running
  useEffect(() => {
    checkServerStatus();
    const interval = setInterval(checkServerStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkServerStatus = () => {
    try {
      const ws = new WebSocket('ws://localhost:3000');
      ws.onopen = () => {
        wsRef.current = ws;
        ws.close();
        setServerRunning(true);
        setStatusMessage('Node.js server is running');
      };
      ws.onclose = () => {
        setServerRunning(false);
        setStatusMessage('Node.js server not running (click Start)');
      };
      ws.onerror = () => {
        setServerRunning(false);
        setStatusMessage('Node.js server not running (click Start)');
      };
    } catch (e) {
      setServerRunning(false);
    }
  };

  // Start Node.js server
  const startServer = () => {
    // In a real deployment, this would use Tauri's shell to start the process
    // For now, we'll just set the flag and let the user start it manually
    // or we could use child_process to start it
    console.log('Starting Node.js remote control server...');
    setStatusMessage('Starting Node.js server... Please wait');
    
    // Try to start the server using Node.js if available
    try {
      const { execSync } = require('child_process');
      // Check if server is already running by trying to connect
      const ws = new WebSocket('ws://localhost:3000');
      ws.onopen = () => {
        wsRef.current = ws;
        ws.close();
        setServerRunning(true);
        setStatusMessage('Node.js server already running');
      };
      ws.onclose = () => {
        setServerRunning(false);
        setStatusMessage('Node.js server not running (click Start to launch)');
      };
    } catch (e) {
      setStatusMessage('Node.js server not running (click Start to launch)');
      console.log('Node.js server start skipped:', e.message);
    }
  };

  // Connect to WebSocket server
  useEffect(() => {
    const connect = () => {
      setIsConnecting(true);
      setStatusMessage('Connecting to desktop server...');
      
      const ws = new WebSocket(serverUrl);
      wsRef.current = ws;
      
      ws.onopen = () => {
        setIsConnected(true);
        setIsConnecting(false);
        setStatusMessage('Connected to desktop');
        console.log('WebSocket connected to desktop server');
      };
      
      ws.onmessage = (event) => {
        const data = event.data;
        if (typeof data === 'string') {
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'screen-update') {
              // Update screen with base64 image
              setScreenImage(`data:image/jpeg;base64,${parsed.image}`);
            } else if (parsed.type === 'battery') {
              setBatteryLevel(parsed.level);
            } else if (parsed.type === 'signal') {
              setSignalStrength(parsed.level);
            } else if (parsed.type === 'status') {
              setStatusMessage(parsed.message);
            }
          } catch (e) {
            // Raw data
          }
        }
      };
      
      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        setStatusMessage('Disconnected from desktop. Reconnecting...');
        console.log('WebSocket disconnected');
        // Attempt reconnection after 3 seconds
        setTimeout(connect, 3000);
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setStatusMessage('Connection error. Attempting reconnect...');
      };
    };
    
    connect();
    
    // Cleanup on unmount
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [serverUrl]);

  // Handle mouse move for virtual trackpad
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isConnected || !wsRef.current) return;
    
    const rect = (canvasRef.current as HTMLCanvasElement).getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setMousePos({ x, y });
    wsRef.current.send(JSON.stringify({
      type: 'mouse-move',
      x,
      y
    }));
  };

  // Handle mouse down/up for click
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isConnected || !wsRef.current) return;
    setMouseDown(true);
    wsRef.current.send(JSON.stringify({
      type: 'mouse-down',
      button: 'left'
    }));
  };

  const handleMouseUp = () => {
    if (!isConnected || !wsRef.current) return;
    setMouseDown(false);
    wsRef.current.send(JSON.stringify({
      type: 'mouse-up',
      button: 'left'
    }));
  };

  // Handle keyboard input
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (!isConnected || !wsRef.current) return;
    setKeyboardInput(e.key);
    wsRef.current.send(JSON.stringify({
      type: 'keypress',
      key: e.key
    }));
  };

  // System power controls
  const handleLock = () => {
    if (!wsRef.current) return;
    wsRef.current.send(JSON.stringify({ type: 'system-command', command: 'lock' }));
    setStatusMessage('Lock command sent to desktop');
  };

  const handleRestart = () => {
    if (!wsRef.current) return;
    wsRef.current.send(JSON.stringify({ type: 'system-command', command: 'restart' }));
    setStatusMessage('Restart command sent to desktop');
  };

  const handleShutdown = () => {
    if (!wsRef.current) return;
    wsRef.current.send(JSON.stringify({ type: 'system-command', command: 'shutdown' }));
    setStatusMessage('Shutdown command sent to desktop');
  };

  // Handle disconnect
  const handleDisconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    setIsConnected(false);
    setIsConnecting(false);
    setStatusMessage('Disconnected');
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="h-16 border-b bg-background/95 backdrop-blur flex items-center px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">Desktop Remote Control</h1>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              <Server className="h-3 w-3" /> {serverRunning ? 'Server ON' : 'Server OFF'}
            </Badge>
            <Badge variant={(isConnected ? 'success' : isConnecting ? 'secondary' : 'destructive')}>
              {(isConnected ? 'Connected' : isConnecting ? 'Connecting' : 'Disconnected')}
            </Badge>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-6 lg:p-8">
        <div className="grid lg:grid-cols-12 gap-6">
          
          {/* Left Panel: Live Screen Share */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-lg">Live Desktop</h2>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Battery: {batteryLevel}%</span>
                  <span className="text-muted-foreground">Signal: {signalStrength}%</span>
                </div>
              </div>
              
              <div className="h-64 sm:h-96 bg-muted rounded-lg overflow-hidden relative">
                {screenImage ? (
                  <img
                    src={screenImage}
                    alt="Desktop screen"
                    className="w-full h-full object-cover"
                    style={{ width: '100%', height: '100%' }}
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading screen...
                  </div>
                )}
                {/* Overlay for virtual trackpad */}
                {isConnected && (
                  <div
                    className="absolute inset-0 cursor-pointer"
                    onMouseMove={handleMouseMove}
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                  />
                )}
              </div>
              
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={handleLock} variant="destructive">
                  <Shield className="mr-1 h-3 w-3" /> Lock
                </Button>
                <Button size="sm" onClick={handleRestart} variant="secondary">
                  <RotateCcw className="mr-1 h-3 w-3" /> Restart
                </Button>
                <Button size="sm" onClick={handleShutdown} variant="danger">
                  <PowerOff className="mr-1 h-3 w-3" /> Shutdown
                </Button>
              </div>
            </div>
          </div>

          {/* Right Panel: Controls & Server Management */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Server Status */}
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <h3 className="font-semibold text-lg mb-3">Server Control</h3>
              <div className="space-y-3">
                <p className="text-sm">
                  <strong>Node.js Remote Control Server</strong>
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={startServer} variant={(serverRunning ? 'secondary' : 'primary')}>
                    {serverRunning ? 'Running' : 'Start Server'}
                  </Button>
                  <span className="text-xs text-muted-foreground">
                    {serverRunning ? 'Port 3000' : 'Not running'}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Starts the WebSocket server that Android devices connect to for remote control
                </p>
              </div>
            </div>

            {/* Connection Status */}
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <h3 className="font-semibold text-lg mb-3">Connection</h3>
              <div className="space-y-2">
                <p className="text-sm">
                  <strong>Server URL:</strong> {serverUrl}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isConnected ? 'Connected to local desktop' : 'Waiting for desktop server...'}
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => setServerUrl('ws://localhost:3000')}>
                    Localhost:3000
                  </Button>
                  <Button size="sm" onClick={() => setServerUrl('ws://192.168.1.1:3000')}>
                    LAN IP:3000
                  </Button>
                </div>
              </div>
            </div>

            {/* Virtual Trackpad */}
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <h3 className="font-semibold text-lg mb-3">Trackpad</h3>
              <div className="h-64 sm:h-80 bg-muted rounded-lg relative overflow-hidden">
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div>
                    <Mouse className="h-6 w-6 mb-2 block mx-auto" /> Trackpad
                  </div>
                  <p className="text-center text-xs opacity-60">Move mouse in screen area to control</p>
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                <Button size="sm" onClick={handleMouseDown} variant="primary" disabled={!isConnected}>
                  <Click className="mr-1 h-3 w-3" /> Click
                </Button>
                <Button size="sm" onClick={handleLock} variant="secondary" disabled={!isConnected}>
                  <Shield className="mr-1 h-3 w-3" /> Lock PC
                </Button>
              </div>
            </div>

            {/* Virtual Keyboard */}
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <h3 className="font-semibold text-lg mb-3">Keyboard</h3>
              <div className="grid grid-cols-3 gap-1">
                <Button size="sm" onClick={() => handleKeyPress({ key: 'Shift' } as any)} className="col-span-1">
                  Shift
                </Button>
                <Button size="sm" onClick={() => handleKeyPress({ key: 'Ctrl' } as any)} className="col-span-1">
                  Ctrl
                </Button>
                <Button size="sm" onClick={() => handleKeyPress({ key: 'Alt' } as any)} className="col-span-1">
                  Alt
                </Button>
                <Button size="sm" onClick={() => handleKeyPress({ key: 'Enter' } as any)} className="col-span-1">
                  Enter
                </Button>
                <Button size="sm" onClick={() => handleKeyPress({ key: 'Space' } as any)} className="col-span-1 w-full col-span-3">
                  Space
                </Button>
                <Button size="sm" onClick={() => handleKeyPress({ key: 'Backspace' } as any)} className="col-span-1">
                  ←
                </Button>
              </div>
            </div>

            {/* System Controls */}
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <h3 className="font-semibold text-lg mb-3">System Controls</h3>
              <div className="grid grid-cols-2 gap-2">
                <Button size="sm" onClick={handleLock} variant="destructive" disabled={!isConnected}>
                  <Shield className="mr-1 h-3 w-3" /> Lock
                </Button>
                <Button size="sm" onClick={handleRestart} variant="secondary" disabled={!isConnected}>
                  <RotateCcw className="mr-1 h-3 w-3" /> Restart
                </Button>
                <Button size="sm" onClick={handleShutdown} variant="danger" disabled={!isConnected}>
                  <PowerOff className="mr-1 h-3 w-3" /> Shutdown
                </Button>
                <Button size="sm" variant="info" onClick={() => window.location.reload()} disabled={!isConnected}>
                  <Reload className="mr-1 h-3 w-3" /> Reload Page
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                These commands send system commands to the desktop via WebSocket
              </p>
            </div>

            {/* Status Log */}
            <div className="bg-card rounded-lg p-4 shadow-sm border">
              <h3 className="font-semibold text-lg mb-3">Status</h3>
              <div className="h-24 overflow-y-auto text-sm text-muted-foreground">
                <p id="status-log">{statusMessage}</p>
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}