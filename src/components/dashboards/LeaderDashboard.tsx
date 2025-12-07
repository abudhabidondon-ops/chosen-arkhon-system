import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Users, TrendingUp, Clock, BookOpen, Target, Upload, Calendar } from 'lucide-react';

interface LeaderDashboardProps {
  user: any;
}

export function LeaderDashboard({ user }: LeaderDashboardProps) {
  const navigate = useNavigate();
  const [teamStats, setTeamStats] = useState({
    teamMembers: 0,
    activeProspects: 0,
    followUpsDue: 0,
    trainingsCompleted: 0,
    onboardingInProgress: 0,
  });
  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [teamMemberIds, setTeamMemberIds] = useState<string[]>([]);

  useEffect(() => {
    if (user) {
      fetchTeamMembers();
    }
  }, [user]);

  useEffect(() => {
    if (teamMemberIds.length > 0) {
      fetchTeamStats();
      fetchTopPerformers();
    }
  }, [teamMemberIds]);

  async function fetchTeamMembers() {
    try {
      const { data: team } = await supabase
        .from('users')
        .select('id')
        .eq('sponsor_user_id', user.id);

      const ids = team?.map(m => m.id) || [];
      setTeamMemberIds(ids);
      setTeamStats(prev => ({ ...prev, teamMembers: ids.length }));
    } catch (error) {
      console.error('Error fetching team members:', error);
    }
  }

  async function fetchTeamStats() {
    try {
      const { count: prospects } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .in('assigned_to_user_id', teamMemberIds)
        .neq('status', 'Joined');

      const today = new Date().toISOString().split('T')[0];
      const { count: followUps } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .in('assigned_to_user_id', teamMemberIds)
        .lte('next_follow_up_date', today)
        .neq('status', 'Joined');

      const { data: onboarding } = await supabase
        .from('member_onboarding_progress')
        .select('status, user_id')
        .in('user_id', teamMemberIds)
        .eq('status', 'InProgress');

      const uniqueMembers = new Set(onboarding?.map(o => o.user_id) || []);

      setTeamStats(prev => ({
        ...prev,
        activeProspects: prospects || 0,
        followUpsDue: followUps || 0,
        onboardingInProgress: uniqueMembers.size,
      }));
    } catch (error) {
      console.error('Error fetching team stats:', error);
    }
  }

  async function fetchTopPerformers() {
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: pointsData } = await supabase
        .from('points_transactions')
        .select('user_id, points')
        .in('user_id', teamMemberIds)
        .gte('created_at', weekAgo.toISOString());

      if (pointsData) {
        const userPoints = pointsData.reduce((acc: any, curr) => {
          acc[curr.user_id] = (acc[curr.user_id] || 0) + curr.points;
          return acc;
        }, {});

        const sorted = Object.entries(userPoints)
          .sort(([, a]: any, [, b]: any) => b - a)
          .slice(0, 5);

        const userIds = sorted.map(([id]) => id);
        const { data: users } = await supabase
          .from('users')
          .select('id, full_name')
          .in('id', userIds);

        const enhanced = sorted.map(([userId, points], index) => ({
          rank: index + 1,
          user_id: userId,
          user_name: users?.find((u) => u.id === userId)?.full_name || 'Unknown',
          total_points: points,
        }));

        setTopPerformers(enhanced);
      }
    } catch (error) {
      console.error('Error fetching top performers:', error);
    }
  }

  const StatCard = ({ icon: Icon, label, value, color = 'blue' }: any) => (
    <Card className="p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <Icon className={`text-${color}-600 opacity-70`} size={28} />
      </div>
    </Card>
  );

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Leader Dashboard
        </h1>
        <p className="text-gray-600 text-sm mt-1">Manage and track your team's performance</p>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Team Overview</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatCard icon={Users} label="Team Members" value={teamStats.teamMembers} color="blue" />
          <StatCard icon={TrendingUp} label="Active Prospects" value={teamStats.activeProspects} color="green" />
          <StatCard icon={Clock} label="Follow-Ups Due" value={teamStats.followUpsDue} color="orange" />
          <StatCard icon={Target} label="Onboarding in Progress" value={teamStats.onboardingInProgress} color="purple" />
          <StatCard icon={BookOpen} label="Trainings Completed" value={teamStats.trainingsCompleted} color="indigo" />
        </div>
      </div>

      {topPerformers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top 5 Performers (This Week)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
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
                    <span className="font-medium text-gray-900">
                      {performer.user_name}
                    </span>
                  </div>
                  <span className="text-blue-600 font-bold">{performer.total_points} pts</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {teamStats.teamMembers === 0 && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent>
            <p className="text-gray-800 font-medium">You don't have any team members yet.</p>
            <p className="text-gray-600 text-sm mt-1">
              Start inviting people to join your team and watch your downline grow!
            </p>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Button onClick={() => navigate('/training/manage')} className="w-full justify-center">
            <Upload size={20} />
            Upload Training
          </Button>
          <Button onClick={() => navigate('/training')} className="w-full justify-center" variant="outline">
            <BookOpen size={20} />
            View Training Library
          </Button>
          <Button onClick={() => navigate('/activity')} className="w-full justify-center" variant="outline">
            <Target size={20} />
            Team Activity
          </Button>
        </div>
      </div>
    </div>
  );
}
