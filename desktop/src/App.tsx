import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { CallsPage } from './pages/CallsPage';
import { SocialPage } from './pages/SocialPage';
import { MemoryPage } from './pages/MemoryPage';
import { SkillsPage } from './pages/SkillsPage';
import { SettingsPage } from './pages/SettingsPage';
import { EndpointCentralPage } from './pages/EndpointCentralPage';
import { AndroidManagementPage } from './pages/AndroidManagementPage';
import { LoginPage } from './pages/LoginPage';
import { useAuthStore } from './stores/authStore';
import { useServerStore } from './stores/serverStore';
import { Loader2, Server, ServerOff } from 'lucide-react';

function App() {
  const { user, isAuthenticated, initializeAuth } = useAuthStore();
  const { serverStatus, startServer, stopServer } = useServerStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initializeAuth();
    setInitialized(true);
  }, [initializeAuth]);

  if (!initialized) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-background">
      {isAuthenticated && <Sidebar />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto p-6">
          <Routes>
            <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" replace />} />
            <Route path="/calls" element={isAuthenticated ? <CallsPage /> : <Navigate to="/login" replace />} />
            <Route path="/social" element={isAuthenticated ? <SocialPage /> : <Navigate to="/login" replace />} />
            <Route path="/memory" element={isAuthenticated ? <MemoryPage /> : <Navigate to="/login" replace />} />
            <Route path="/skills" element={isAuthenticated ? <SkillsPage /> : <Navigate to="/login" replace />} />
            <Route path="/settings" element={isAuthenticated ? <SettingsPage /> : <Navigate to="/login" replace />} />
            <Route path="/endpoint-central" element={isAuthenticated ? <EndpointCentralPage /> : <Navigate to="/login" replace />} />
            <Route path="/android-management" element={isAuthenticated ? <AndroidManagementPage /> : <Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;