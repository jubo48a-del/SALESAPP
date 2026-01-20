
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  FileText, 
  Wallet, 
  BarChart3, 
  Settings, 
  Info, 
  LogOut, 
  Menu, 
  X,
  Plus,
  ArrowUpRight,
  TrendingUp,
  CreditCard,
  User
} from 'lucide-react';
import { db } from './db';
import Dashboard from './pages/Dashboard';
import Sales from './pages/Sales';
import Applications from './pages/Applications';
import BakiSystem from './pages/BakiSystem';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';
import About from './pages/About';
import Login from './pages/Login';

const SidebarItem = ({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) => (
  <Link 
    to={to} 
    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
      active 
        ? 'bg-blue-600/20 text-blue-400 border border-blue-500/20 shadow-lg shadow-blue-500/10' 
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </Link>
);

// Explicitly define AppLayout as a React.FC to handle children correctly and satisfy TypeScript
const AppLayout: React.FC<{ children: React.ReactNode, onLogout: () => void }> = ({ children, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans">
      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-72 glass border-r border-white/5 z-50 transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center space-x-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
              <TrendingUp className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Madina Aviation</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Point & IT Point</p>
            </div>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto">
            <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/'} />
            <SidebarItem to="/sales" icon={ShoppingCart} label="Daily Sales" active={location.pathname === '/sales'} />
            <SidebarItem to="/applications" icon={FileText} label="Applications" active={location.pathname === '/applications'} />
            <SidebarItem to="/baki" icon={Wallet} label="Baki System" active={location.pathname === '/baki'} />
            <SidebarItem to="/reports" icon={BarChart3} label="Reports" active={location.pathname === '/reports'} />
            <div className="pt-4 mt-4 border-t border-white/5">
              <SidebarItem to="/settings" icon={Settings} label="Settings" active={location.pathname === '/settings'} />
              <SidebarItem to="/about" icon={Info} label="About" active={location.pathname === '/about'} />
            </div>
          </nav>

          <button 
            onClick={onLogout}
            className="mt-auto flex items-center space-x-3 px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all duration-200"
          >
            <LogOut size={20} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="lg:hidden sticky top-0 p-4 glass border-b border-white/5 z-30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <TrendingUp className="text-blue-500" size={24} />
             <span className="font-bold">Madina Aviation</span>
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-slate-400">
            <Menu size={24} />
          </button>
        </header>

        <div className="max-w-7xl mx-auto p-4 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('isAuth') === 'true';
  });
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    db.init().then(() => setDbReady(true));
  }, []);

  const handleLogin = (success: boolean) => {
    if (success) {
      localStorage.setItem('isAuth', 'true');
      setIsAuthenticated(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('isAuth');
    setIsAuthenticated(false);
  };

  if (!dbReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-slate-400 font-medium animate-pulse">Initializing Database...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <AppLayout onLogout={handleLogout}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sales" element={<Sales />} />
          <Route path="/applications" element={<Applications />} />
          <Route path="/baki" element={<BakiSystem />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </Router>
  );
};

export default App;
