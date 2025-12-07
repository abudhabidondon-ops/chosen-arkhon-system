import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AdminDashboard } from '../components/dashboards/AdminDashboard';
import { LeaderDashboard } from '../components/dashboards/LeaderDashboard';
import { MemberDashboard } from '../components/dashboards/MemberDashboard';

export function DashboardPage() {
  const { user } = useAuth();
  const [userRole, setUserRole] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserRole();
    }
  }, [user]);

  async function fetchUserRole() {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user?.id)
        .maybeSingle();

      if (error) throw error;
      setUserRole(data?.role || 'Member');
    } catch (error) {
      console.error('Error fetching user role:', error);
      setUserRole('Member');
    } finally {
      setLoading(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  if (userRole === 'Admin') {
    return <AdminDashboard user={user} />;
  }

  if (userRole === 'Leader') {
    return <LeaderDashboard user={user} />;
  }

  return <MemberDashboard user={user} />;
}
