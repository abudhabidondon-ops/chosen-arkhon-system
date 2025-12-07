import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { TrendingUp, Clock, BookOpen, Zap, CheckCircle, UserPlus } from 'lucide-react';

interface MemberDashboardProps {
  user: any;
}

export function MemberDashboard({ user }: MemberDashboardProps) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    activeProspects: 0,
    followUpsDue: 0,
    trainingsCompleted: 0,
    pointsThisWeek: 0,
    onboardingProgress: 0,
  });
  const [todayActivity, setTodayActivity] = useState({
    prospectsAdded: 0,
    followUpsDone: 0,
    trainingsCompleted: 0,
  });
  const [dailyQuote, setDailyQuote] = useState<any>(null);

  useEffect(() => {
    if (user) {
      fetchStats();
      fetchTodayActivity();
      fetchDailyQuote();
    }
  }, [user]);

  async function fetchStats() {
    try {
      const { count: prospects } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_to_user_id', user.id)
        .neq('status', 'Joined');

      const today = new Date().toISOString().split('T')[0];
      const { count: followUps } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_to_user_id', user.id)
        .lte('next_follow_up_date', today)
        .neq('status', 'Joined');

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const { data: points } = await supabase
        .from('points_transactions')
        .select('points')
        .eq('user_id', user.id)
        .gte('created_at', weekAgo.toISOString());

      const totalPoints = points?.reduce((sum, p) => sum + p.points, 0) || 0;

      const { data: onboarding } = await supabase
        .from('member_onboarding_progress')
        .select('status')
        .eq('user_id', user.id);

      const completed = onboarding?.filter(o => o.status === 'Done').length || 0;
      const total = onboarding?.length || 1;
      const progress = Math.round((completed / total) * 100);

      setStats({
        activeProspects: prospects || 0,
        followUpsDue: followUps || 0,
        trainingsCompleted: 0,
        pointsThisWeek: totalPoints,
        onboardingProgress: progress,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }

  async function fetchTodayActivity() {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { count: prospectsAdded } = await supabase
        .from('prospects')
        .select('*', { count: 'exact', head: true })
        .eq('assigned_to_user_id', user.id)
        .gte('created_at', `${today}T00:00:00`)
        .lte('created_at', `${today}T23:59:59`);

      const { data: activityLog } = await supabase
        .from('activity_log')
        .select('type')
        .eq('user_id', user.id)
        .gte('created_at', `${today}T00:00:00`);

      const followUps = activityLog?.filter(a => a.type === 'FollowUp').length || 0;
      const trainings = activityLog?.filter(a => a.type === 'Training').length || 0;

      setTodayActivity({
        prospectsAdded: prospectsAdded || 0,
        followUpsDone: followUps,
        trainingsCompleted: trainings,
      });
    } catch (error) {
      console.error('Error fetching today activity:', error);
    }
  }

  async function fetchDailyQuote() {
    try {
      const { data } = await supabase
        .from('motivational_quotes')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .maybeSingle();

      setDailyQuote(data || {
        text: 'Consistency is the real flex. Kahit konti, basta araw-araw.',
        author: 'CHOSEN ARKHON',
      });
    } catch (error) {
      console.error('Error fetching quote:', error);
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
          Welcome, {user.full_name?.split(' ')[0]}!
        </h1>
        <p className="text-gray-600 text-sm mt-1">You are CHOSEN ARKHON</p>
      </div>

      {dailyQuote && (
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-600">
          <CardContent>
            <p className="text-lg font-semibold text-gray-900 italic">"{dailyQuote.text}"</p>
            <p className="text-gray-600 text-sm mt-3">— {dailyQuote.author}</p>
          </CardContent>
        </Card>
      )}

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Today's Activity</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4 bg-green-50 border-green-200">
            <div className="flex items-center gap-3">
              <UserPlus className="text-green-600" size={24} />
              <div>
                <p className="text-sm text-gray-600">Prospects Added</p>
                <p className="text-2xl font-bold text-gray-900">{todayActivity.prospectsAdded}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-blue-50 border-blue-200">
            <div className="flex items-center gap-3">
              <Clock className="text-blue-600" size={24} />
              <div>
                <p className="text-sm text-gray-600">Follow-Ups Done</p>
                <p className="text-2xl font-bold text-gray-900">{todayActivity.followUpsDone}</p>
              </div>
            </div>
          </Card>
          <Card className="p-4 bg-purple-50 border-purple-200">
            <div className="flex items-center gap-3">
              <BookOpen className="text-purple-600" size={24} />
              <div>
                <p className="text-sm text-gray-600">Trainings Completed</p>
                <p className="text-2xl font-bold text-gray-900">{todayActivity.trainingsCompleted}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Your Progress</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={TrendingUp} label="Active Prospects" value={stats.activeProspects} />
          <StatCard icon={Clock} label="Follow-Ups Due" value={stats.followUpsDue} color="orange" />
          <StatCard icon={Zap} label="Points This Week" value={stats.pointsThisWeek} color="yellow" />
          <Card className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">Onboarding</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stats.onboardingProgress}%</p>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all"
                    style={{ width: `${stats.onboardingProgress}%` }}
                  />
                </div>
              </div>
              <CheckCircle className="text-green-600 opacity-70" size={28} />
            </div>
          </Card>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button onClick={() => navigate('/prospects')} className="w-full justify-center">
            <UserPlus size={20} />
            Add Prospect
          </Button>
          <Button onClick={() => navigate('/onboarding')} className="w-full justify-center" variant="outline">
            <CheckCircle size={20} />
            View Onboarding
          </Button>
          <Button onClick={() => navigate('/training')} className="w-full justify-center" variant="outline">
            <BookOpen size={20} />
            View Trainings
          </Button>
          <Button onClick={() => navigate('/activity')} className="w-full justify-center" variant="outline">
            <Zap size={20} />
            Log Activity
          </Button>
        </div>
      </div>
    </div>
  );
}
