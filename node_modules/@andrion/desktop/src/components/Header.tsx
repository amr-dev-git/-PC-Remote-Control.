import { useServerStore } from '../stores/serverStore';
import { Button } from './ui/Button';
import { cn } from '../utils/helpers';
import { Menu, X, Sun, Moon, Monitor, Server, Wifi, WifiOff } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from './ui/DropdownMenu';
import { Badge } from './ui/Badge';

export function Header() {
  const { serverStatus, checkServerHealth } = useServerStore();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getStatusConfig = () => {
    switch (serverStatus) {
      case 'running':
        return { icon: <Server className="h-4 w-4" />, variant: 'success' as const, label: 'Running' };
      case 'starting':
        return { icon: <Server className="h-4 w-4 animate-pulse" />, variant: 'warning' as const, label: 'Starting...' };
      case 'stopping':
        return { icon: <Server className="h-4 w-4 animate-pulse" />, variant: 'warning' as const, label: 'Stopping...' };
      case 'error':
        return { icon: <WifiOff className="h-4 w-4" />, variant: 'destructive' as const, label: 'Error' };
      default:
        return { icon: <WifiOff className="h-4 w-4" />, variant: 'secondary' as const, label: 'Stopped' };
    }
  };

  const { icon: statusIcon, variant: statusVariant, label: statusLabel } = getStatusConfig();

  return (
    <header className={cn('h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40', 'flex items-center gap-4 px-4')}>
      <button
        className="lg:hidden p-2 rounded-md hover:bg-accent"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <div className="flex items-center gap-3">
        <span className="text-xl font-bold">Andrion</span>
        <Badge variant={statusVariant} className="hidden sm:inline-flex gap-1">
          {statusIcon} {statusLabel}
        </Badge>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>

        {/* Server Status Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-1" onClick={checkServerHealth}>
              {statusIcon}
              <span className="hidden sm:inline">{statusLabel}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={checkServerHealth} disabled={serverStatus === 'starting' || serverStatus === 'stopping'}>
              <Wifi className="h-4 w-4 mr-2" />
              Refresh Status
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Monitor className="h-4 w-4 mr-2" />
              Open Server UI
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Server className="h-4 w-4 mr-2" />
              View Logs
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

// Need to import useState
import { useState } from 'react';