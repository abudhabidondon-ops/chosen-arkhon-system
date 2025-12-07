import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Trophy, Award, TrendingUp } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  user_id: string;
  user_name: string;
  total_points: number;
}

export function LeaderboardPage() {
  const { user } = useAuth();
  const [weeklyLeaders, setWeeklyLeaders] = useState<LeaderboardEntry[]>([]);
  const [monthlyLeaders, setMonthlyLeaders] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'weekly' | 'monthly'>('weekly');
  const [userBadges, setUserBadges] = useState<any[]>([]);

  useEffect(() => {
    fetchLeaderboards();
    fetchUserBadges();
  }, []);

  async function fetchLeaderboards() {
    try {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: weeklyPoints } = await supabase
        .from('points_transactions')
        .select('user_id, points')
        .gte('created_at', weekAgo.toISOString());

      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);

      const { data: monthlyPoints } = await supabase
        .from('points_transactions')
        .select('user_id, points')
        .gte('created_at', monthAgo.toISOString());

      const processLeaderboard = async (pointsData: any[]) => {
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
          .select('id, full_name')
          .in('id', userIds);

        return sorted.map(([userId, points], index) => ({
          rank: index + 1,
          user_id: userId,
          user_name: users?.find((u) => u.id === userId)?.full_name || 'Unknown',
          total_points: points as number,
        }));
      };

      if (weeklyPoints) {
        const weekly = await processLeaderboard(weeklyPoints);
        setWeeklyLeaders(weekly);
      }

      if (monthlyPoints) {
        const monthly = await processLeaderboard(monthlyPoints);
        setMonthlyLeaders(monthly);
      }
    } catch (error) {
      console.error('Error fetching leaderboards:', error);
    }
  }

  async function fetchUserBadges() {
    try {
      const { data } = await supabase
        .from('user_badges')
        .select(`
          *,
          badges (name, level, description)
        `)
        .eq('user_id', user?.id)
        .order('awarded_at', { ascending: false });

      setUserBadges(data || []);
    } catch (error) {
      console.error('Error fetching badges:', error);
    }
  }

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: '🏆', label: 'Top Performer', color: 'text-yellow-600' };
    if (rank === 2) return { icon: '🥈', label: 'Rising Star', color: 'text-gray-500' };
    if (rank === 3) return { icon: '🥉', label: 'On Fire', color: 'text-orange-600' };
    return { icon: '', label: '', color: '' };
  };

  const leaders = activeTab === 'weekly' ? weeklyLeaders : monthlyLeaders;

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Leaderboard</h1>
        <p className="text-gray-600 text-sm mt-1">Top Performers sa CHOSEN ARKHON</p>
      </div>

      {userBadges.length > 0 && (
        <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="text-yellow-600" />
              Your Badges
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {userBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="bg-white px-4 py-2 rounded-lg shadow-sm border border-yellow-200"
                >
                  <p className="font-bold text-gray-900">{badge.badges.name}</p>
                  <p className="text-xs text-gray-600">{badge.badges.level}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('weekly')}
          className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'weekly'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          This Week
        </button>
        <button
          onClick={() => setActiveTab('monthly')}
          className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
            activeTab === 'monthly'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          This Month
        </button>
      </div>

      <Card>
        <CardContent className="space-y-3 p-4">
          {leaders.length === 0 ? (
            <div className="text-center py-12">
              <Trophy size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">No data yet. Start earning points!</p>
            </div>
          ) : (
            leaders.map((entry) => {
              const badge = getRankBadge(entry.rank);
              const isCurrentUser = entry.user_id === user?.id;

              return (
                <div
                  key={entry.user_id}
                  className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                    isCurrentUser
                      ? 'bg-blue-50 border-2 border-blue-500'
                      : entry.rank <= 3
                      ? 'bg-gradient-to-r from-yellow-50 to-orange-50'
                      : 'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-white ${
                        entry.rank === 1
                          ? 'bg-yellow-500'
                          : entry.rank === 2
                          ? 'bg-gray-400'
                          : entry.rank === 3
                          ? 'bg-orange-500'
                          : 'bg-blue-600'
                      }`}
                    >
                      {entry.rank}
                    </div>

                    <div>
                      <p className="font-bold text-gray-900">
                        {entry.user_name}
                        {isCurrentUser && ' (You)'}
                      </p>
                      {badge.label && (
                        <p className={`text-sm font-medium ${badge.color}`}>
                          {badge.icon} {badge.label}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">{entry.total_points}</p>
                    <p className="text-xs text-gray-600">points</p>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}
