import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Users, TrendingUp, Clock, BookOpen, Award, Settings, UserPlus, Target } from 'lucide-react';

interface AdminDashboardProps {
  user: any;
}

export function AdminDashboard({ user }: AdminDashboardProps) {
  const navigate = useNavigate();
  const [orgStats, setOrgStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    totalProspects: 0,
    followUpsDue: 0,
    trainingsCompleted: 0,
    newMembersThisWeek: 0,
  });
  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [recentMembers, setRecentMembers] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchOrgStats();
      fetchTopPerformers();
      fetchRecentMembers();
    }
  }, [user]);

  async function fetchOrgStats() {
    try {
      const { count: totalMembers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true });

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { count: newMembers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', weekAgo.toISOString());

      const { data: activeUsers } = await supabase
        .from('daily_activity_scores')
        .select('user_id')
        .gte('date', weekAgo.toISOString().split('T')[0]);

      const uniqueActive = new Set(activeUsers?.map(a => a.user_id) || []);

      const { count: prospects } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .neq('status', 'Joined');

      const today = new Date().toISOString().split('T')[0];
      const { count: followUps } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .lte('next_follow_up_date', today)
        .neq('status', 'Joined');

      const { count: trainings } = await supabase
        .from('training_progress')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Completed')
        .gte('updated_at', weekAgo.toISOString());

      setOrgStats({
        totalMembers: totalMembers || 0,
        activeMembers: uniqueActive.size,
        totalProspects: prospects || 0,
        followUpsDue: followUps || 0,
        trainingsCompleted: trainings || 0,
        newMembersThisWeek: newMembers || 0,
      });
    } catch (error) {
      console.error('Error fetching org stats:', error);
    }
  }

  async function fetchTopPerformers() {
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: pointsData } = await supabase
        .from('points_transactions')
        .select('user_id, points')
        .gte('created_at', weekAgo.toISOString());

      if (pointsData) {
        const userPoints = pointsData.reduce((acc: any, curr) => {
          acc[curr.user_id] = (acc[curr.user_id] || 0) + curr.points;
          return acc;
        }, {});

        const sorted = Object.entries(userPoints)
          .sort(([, a]: any, [, b]: any) => b - a)
          .slice(0, 10);

        const userIds = sorted.map(([id]) => id);
        const { data: users } = await supabase
          .from('users')
          .select('id, full_name, role')
          .in('id', userIds);

        const enhanced = sorted.map(([userId, points], index) => ({
          rank: index + 1,
          user_id: userId,
          user_name: users?.find((u) => u.id === userId)?.full_name || 'Unknown',
          role: users?.find((u) => u.id === userId)?.role || 'Member',
          total_points: points,
        }));

        setTopPerformers(enhanced);
      }
    } catch (error) {
      console.error('Error fetching top performers:', error);
    }
  }

  async function fetchRecentMembers() {
    try {
      const { data } = await supabase
        .from('users')
        .select('id, full_name, email, country, role, created_at')
        .order('created_at', { ascending: false })
        .limit(5);

      setRecentMembers(data || []);
    } catch (error) {
      console.error('Error fetching recent members:', error);
    }
  }

  const StatCard = ({ icon: Icon, label, value, color = 'blue', subtitle }: any) => (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <Icon className={`text-${color}-600 opacity-70`} size={28} />
      </div>
    </Card>
  );

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 text-sm mt-1">Organization-wide overview and management</p>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Team-Wide Statistics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard
            icon={Users}
            label="Total Members"
            value={orgStats.totalMembers}
            subtitle={`${orgStats.newMembersThisWeek} new this week`}
            color="blue"
          />
          <StatCard
            icon={Target}
            label="Active Members"
            value={orgStats.activeMembers}
            subtitle="Last 7 days"
            color="green"
          />
          <StatCard
            icon={TrendingUp}
            label="Active Prospects"
            value={orgStats.totalProspects}
            color="purple"
          />
          <StatCard
            icon={Clock}
            label="Follow-Ups Due"
            value={orgStats.followUpsDue}
            subtitle="Today"
            color="orange"
          />
          <StatCard
            icon={BookOpen}
            label="Trainings Completed"
            value={orgStats.trainingsCompleted}
            subtitle="This week"
            color="indigo"
          />
          <StatCard
            icon={UserPlus}
            label="New Members"
            value={orgStats.newMembersThisWeek}
            subtitle="Last 7 days"
            color="teal"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {topPerformers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Performers (This Week)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {topPerformers.map((performer) => (
                  <div
                    key={performer.user_id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`flex items-center justify-center w-8 h-8 ${
                        performer.rank === 1 ? 'bg-yellow-500' :
                        performer.rank === 2 ? 'bg-gray-400' :
                        performer.rank === 3 ? 'bg-orange-600' :
                        'bg-blue-600'
                      } text-white font-bold rounded-full text-sm`}>
                        {performer.rank}
                      </span>
                      <div>
                        <span className="font-medium text-gray-900 block">
                          {performer.user_name}
                        </span>
                        <span className="text-xs text-gray-500">{performer.role}</span>
                      </div>
                    </div>
                    <span className="text-blue-600 font-bold">{performer.total_points} pts</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {recentMembers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{member.full_name}</p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {member.role}
                      </span>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(member.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button onClick={() => navigate('/users')} className="w-full justify-center">
            <Settings size={20} />
            Manage Users & Roles
          </Button>
          <Button onClick={() => navigate('/training/manage')} className="w-full justify-center" variant="outline">
            <BookOpen size={20} />
            Manage Training
          </Button>
          <Button onClick={() => navigate('/activity')} className="w-full justify-center" variant="outline">
            <Target size={20} />
            View Team Activity
          </Button>
          <Button onClick={() => navigate('/leaderboard')} className="w-full justify-center" variant="outline">
            <Award size={20} />
            View Leaderboard
          </Button>
        </div>
      </div>
    </div>
  );
}
