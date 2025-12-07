import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  Home,
  Users,
  BookOpen,
  Award,
  BarChart3,
  LogOut,
  Menu,
  X,
  UserCircle,
  Zap,
  Settings,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    fetchUserRole();
  }, [user]);

  async function fetchUserRole() {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;
      setUserRole(data?.role || '');
    } catch (error) {
      console.error('Error fetching user role:', error);
    }
  }

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const baseNavItems = [
    { icon: Home, label: 'Dashboard', path: '/', taglish: 'Dashboard' },
    { icon: Users, label: 'Prospects', path: '/prospects', taglish: 'Prospects' },
    { icon: BookOpen, label: 'Training', path: '/training', taglish: 'Training' },
    { icon: Award, label: 'Leaderboard', path: '/leaderboard', taglish: 'Leaderboard' },
    { icon: BarChart3, label: 'Activity', path: '/activity', taglish: 'Activity' },
  ];

  const adminNavItems = userRole === 'Admin'
    ? [{ icon: Settings, label: 'Users', path: '/users', taglish: 'User Management' }]
    : [];

  const navItems = [...baseNavItems, ...adminNavItems];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Zap className="text-blue-600" size={28} />
            <h1 className="font-bold text-lg text-gray-900">CHOSEN ARKHON</h1>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <span className="text-sm text-gray-600">{user?.full_name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-gray-700 hover:text-red-600 transition-colors text-sm"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-gray-700 hover:text-blue-600"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-200 py-2 px-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
                  {item.taglish}
                </button>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        )}
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden md:flex md:w-64 bg-white border-r border-gray-200 flex-col">
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={20} />
                  {item.taglish}
                </button>
              );
            })}
          </nav>

          <div className="px-4 py-6 border-t border-gray-200">
            <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-gray-50">
              <UserCircle size={40} className="text-gray-400" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.full_name}</p>
                <p className="text-xs text-gray-500">{user?.role}</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto">
          <div className="p-4 md:p-6">
            {children}
          </div>
        </main>
      </div>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex justify-around py-2 z-40">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'text-blue-600'
                  : 'text-gray-600'
              }`}
            >
              <Icon size={24} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="md:hidden h-20" />
    </div>
  );
}
