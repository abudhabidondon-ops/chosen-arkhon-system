import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { BookOpen, Video, FileText, CheckSquare, PlayCircle, Settings, ExternalLink } from 'lucide-react';

interface TrainingItem {
  id: string;
  title: string;
  type: string;
  level: string;
  topic: string;
  duration_minutes?: number;
  url?: string;
  description?: string;
  completed?: boolean;
}

export function TrainingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trainings, setTrainings] = useState<TrainingItem[]>([]);
  const [filteredTrainings, setFilteredTrainings] = useState<TrainingItem[]>([]);
  const [filterLevel, setFilterLevel] = useState('All');
  const [filterTopic, setFilterTopic] = useState('All');
  const [userRole, setUserRole] = useState<string>('');

  useEffect(() => {
    fetchTrainings();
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

  useEffect(() => {
    let filtered = trainings;

    if (filterLevel !== 'All') {
      filtered = filtered.filter(t => t.level === filterLevel);
    }

    if (filterTopic !== 'All') {
      filtered = filtered.filter(t => t.topic === filterTopic);
    }

    setFilteredTrainings(filtered);
  }, [filterLevel, filterTopic, trainings]);

  async function fetchTrainings() {
    try {
      const { data: trainingData, error } = await supabase
        .from('training_items')
        .select('*')
        .eq('is_active', true)
        .order('level', { ascending: true });

      if (error) throw error;

      const { data: progressData } = await supabase
        .from('training_progress')
        .select('training_item_id, status')
        .eq('user_id', user?.id);

      const enhanced = trainingData?.map(training => ({
        ...training,
        completed: progressData?.some(p => p.training_item_id === training.id && p.status === 'Completed') || false,
      })) || [];

      setTrainings(enhanced);
      setFilteredTrainings(enhanced);
    } catch (error) {
      console.error('Error fetching trainings:', error);
    }
  }

  async function markAsCompleted(trainingId: string) {
    try {
      const { error: upsertError } = await supabase
        .from('training_progress')
        .upsert({
          user_id: user?.id,
          training_item_id: trainingId,
          status: 'Completed',
          completed_at: new Date().toISOString(),
        }, { onConflict: 'user_id,training_item_id' });

      if (upsertError) throw upsertError;

      await supabase.from('points_transactions').insert({
        user_id: user?.id,
        source_type: 'TrainingCompleted',
        points: 3,
        description: 'Completed a training',
      });

      fetchTrainings();
    } catch (error) {
      console.error('Error marking training as completed:', error);
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Video': return Video;
      case 'PDF': return FileText;
      case 'Checklist': return CheckSquare;
      case 'Script': return FileText;
      default: return BookOpen;
    }
  };

  const levelColors: Record<string, string> = {
    Beginner: 'bg-green-100 text-green-800',
    Intermediate: 'bg-yellow-100 text-yellow-800',
    Advanced: 'bg-red-100 text-red-800',
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">CHOSEN ARKHON Academy</h1>
          <p className="text-gray-600 text-sm mt-1">Training Library</p>
        </div>
        {(userRole === 'Leader' || userRole === 'Admin') && (
          <Button onClick={() => navigate('/training/manage')} variant="outline">
            <Settings size={18} />
            Manage Training
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Topic</label>
          <select
            value={filterTopic}
            onChange={(e) => setFilterTopic(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Topics</option>
            <option value="Mindset">Mindset</option>
            <option value="Prospecting">Prospecting</option>
            <option value="Closing">Closing</option>
            <option value="SocialMedia">Social Media</option>
            <option value="Duplication">Duplication</option>
            <option value="ProductTraining">Product Training</option>
            <option value="Leadership">Leadership</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTrainings.map((training) => {
          const Icon = getTypeIcon(training.type);

          return (
            <Card key={training.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="text-blue-600" size={24} />
                    {training.completed && <CheckSquare className="text-green-600" size={20} />}
                  </div>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${levelColors[training.level]}`}>
                    {training.level}
                  </span>
                </div>

                <h3 className="font-bold text-lg text-gray-900">{training.title}</h3>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="bg-gray-100 px-2 py-1 rounded">{training.type}</span>
                  <span className="bg-gray-100 px-2 py-1 rounded">{training.topic}</span>
                </div>

                {training.duration_minutes && (
                  <p className="text-sm text-gray-600">⏱️ {training.duration_minutes} minutes</p>
                )}

                {training.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{training.description}</p>
                )}

                <div className="space-y-2">
                  {training.url && training.url !== '#' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => window.open(training.url, '_blank')}
                    >
                      <ExternalLink size={16} />
                      View {training.type}
                    </Button>
                  )}

                  {!training.completed ? (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => markAsCompleted(training.id)}
                    >
                      <PlayCircle size={16} />
                      Mark as Completed
                    </Button>
                  ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-2 text-center text-green-700 text-sm font-medium">
                      ✓ Completed
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredTrainings.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No trainings found for the selected filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
