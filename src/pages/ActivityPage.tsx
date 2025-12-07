import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { BarChart3, TrendingUp } from 'lucide-react';

interface DailyScore {
  date: string;
  prospects_added: number;
  followups_done: number;
  presentations_done: number;
  trainings_attended: number;
  posts_made: number;
  score_value: number;
}

export function ActivityPage() {
  const { user } = useAuth();
  const [todayScore, setTodayScore] = useState<DailyScore | null>(null);
  const [recentScores, setRecentScores] = useState<DailyScore[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    if (user) {
      fetchActivityData();
    }
  }, [user]);

  async function fetchActivityData() {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: todayData } = await supabase
        .from('daily_activity_scores')
        .select('*')
        .eq('user_id', user?.id)
        .eq('date', today)
        .maybeSingle();

      if (todayData) {
        setTodayScore(todayData);
      } else {
        setTodayScore({
          date: today,
          prospects_added: 0,
          followups_done: 0,
          presentations_done: 0,
          trainings_attended: 0,
          posts_made: 0,
          score_value: 0,
        });
      }

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: weekData } = await supabase
        .from('daily_activity_scores')
        .select('*')
        .eq('user_id', user?.id)
        .gte('date', weekAgo.toISOString().split('T')[0])
        .order('date', { ascending: false });

      setRecentScores(weekData || []);

      const { data: points } = await supabase
        .from('points_transactions')
        .select('points')
        .eq('user_id', user?.id);

      const total = points?.reduce((sum, p) => sum + p.points, 0) || 0;
      setTotalPoints(total);
    } catch (error) {
      console.error('Error fetching activity data:', error);
    }
  }

  const ActivityMetric = ({ label, value, color }: { label: string; value: number; color: string }) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span className={`text-xl font-bold ${color}`}>{value}</span>
    </div>
  );

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Daily Activity</h1>
        <p className="text-gray-600 text-sm mt-1">Your Daily Scorecard</p>
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-600">
        <CardHeader>
          <CardTitle>Total Points Earned</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-blue-600">{totalPoints}</p>
          <p className="text-sm text-gray-600 mt-2">Keep going! Every point counts.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Today's Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {todayScore && (
            <>
              <ActivityMetric
                label="Prospects Added"
                value={todayScore.prospects_added}
                color="text-blue-600"
              />
              <ActivityMetric
                label="Follow-Ups Done"
                value={todayScore.followups_done}
                color="text-green-600"
              />
              <ActivityMetric
                label="Presentations Done"
                value={todayScore.presentations_done}
                color="text-orange-600"
              />
              <ActivityMetric
                label="Trainings Attended"
                value={todayScore.trainings_attended}
                color="text-purple-600"
              />
              <ActivityMetric
                label="Posts Made"
                value={todayScore.posts_made}
                color="text-pink-600"
              />

              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900">Today's Score</span>
                  <span className="text-3xl font-bold text-blue-600">{todayScore.score_value}</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-600">
        <CardContent>
          <p className="text-lg font-semibold text-gray-900 italic">
            "Consistency is the real flex. Kahit konti, basta araw-araw."
          </p>
          <p className="text-gray-600 text-sm mt-2">— CHOSEN ARKHON</p>
        </CardContent>
      </Card>

      {recentScores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Last 7 Days</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentScores.map((score) => (
                <div
                  key={score.date}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {new Date(score.date).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>P: {score.prospects_added}</span>
                    <span>F: {score.followups_done}</span>
                    <span>Pr: {score.presentations_done}</span>
                    <span className="font-bold text-blue-600">{score.score_value} pts</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {recentScores.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Start tracking your daily activities!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
