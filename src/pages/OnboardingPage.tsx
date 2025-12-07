import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CheckCircle, Circle, Clock, Target } from 'lucide-react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  order_index: number;
  category: string;
  status?: string;
  progress_id?: string;
}

export function OnboardingPage() {
  const { user } = useAuth();
  const [steps, setSteps] = useState<OnboardingStep[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (user) {
      fetchOnboardingSteps();
    }
  }, [user]);

  async function fetchOnboardingSteps() {
    try {
      const { data: stepsData, error: stepsError } = await supabase
        .from('onboarding_steps')
        .select('*')
        .eq('is_active', true)
        .order('order_index');

      if (stepsError) throw stepsError;

      const { data: progressData, error: progressError } = await supabase
        .from('member_onboarding_progress')
        .select('*')
        .eq('user_id', user?.id);

      if (progressError) throw progressError;

      const enhancedSteps = stepsData?.map(step => {
        const userProgress = progressData?.find(p => p.onboarding_step_id === step.id);
        return {
          ...step,
          status: userProgress?.status || 'NotStarted',
          progress_id: userProgress?.id,
        };
      }) || [];

      setSteps(enhancedSteps);

      const completed = enhancedSteps.filter(s => s.status === 'Done').length;
      const total = enhancedSteps.length || 1;
      setProgress(Math.round((completed / total) * 100));
    } catch (error) {
      console.error('Error fetching onboarding steps:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStepStatus(stepId: string, progressId: string | undefined, newStatus: string) {
    try {
      if (progressId) {
        const updates: any = { status: newStatus };
        if (newStatus === 'Done') {
          updates.completed_at = new Date().toISOString();
        }

        const { error } = await supabase
          .from('member_onboarding_progress')
          .update(updates)
          .eq('id', progressId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('member_onboarding_progress')
          .insert({
            user_id: user?.id,
            onboarding_step_id: stepId,
            status: newStatus,
            completed_at: newStatus === 'Done' ? new Date().toISOString() : null,
          })
          .select()
          .single();

        if (error) throw error;
      }

      fetchOnboardingSteps();
    } catch (error) {
      console.error('Error updating step status:', error);
      alert('Failed to update step status');
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Done':
        return <CheckCircle className="text-green-600" size={24} />;
      case 'InProgress':
        return <Clock className="text-blue-600" size={24} />;
      default:
        return <Circle className="text-gray-400" size={24} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Done':
        return 'bg-green-50 border-green-200';
      case 'InProgress':
        return 'bg-blue-50 border-blue-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const groupedSteps = steps.reduce((acc, step) => {
    if (!acc[step.category]) {
      acc[step.category] = [];
    }
    acc[step.category].push(step);
    return acc;
  }, {} as Record<string, OnboardingStep[]>);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-600">Loading onboarding steps...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Onboarding Checklist</h1>
        <p className="text-gray-600 text-sm mt-1">Complete these steps to become a fully onboarded member</p>
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-blue-100">
        <CardContent className="py-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <Target className="text-blue-600" size={32} />
              <div>
                <p className="text-lg font-semibold text-gray-900">Your Progress</p>
                <p className="text-sm text-gray-600">
                  {steps.filter(s => s.status === 'Done').length} of {steps.length} steps completed
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-blue-600">{progress}%</p>
            </div>
          </div>
          <div className="w-full bg-white rounded-full h-3 shadow-inner">
            <div
              className="bg-blue-600 h-3 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {Object.entries(groupedSteps).map(([category, categorySteps]) => (
        <div key={category}>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">{category}</h2>
          <div className="space-y-3">
            {categorySteps.map((step, index) => (
              <Card key={step.id} className={`${getStatusColor(step.status || 'NotStarted')} border-2`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 mt-1">
                      {getStatusIcon(step.status || 'NotStarted')}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-gray-900 text-lg">
                            {index + 1}. {step.title}
                          </h3>
                          <p className="text-gray-600 mt-1 text-sm">{step.description}</p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          {step.status !== 'Done' && (
                            <>
                              {step.status === 'InProgress' ? (
                                <Button
                                  size="sm"
                                  onClick={() => updateStepStatus(step.id, step.progress_id, 'Done')}
                                >
                                  Mark as Done
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => updateStepStatus(step.id, step.progress_id, 'InProgress')}
                                >
                                  Start
                                </Button>
                              )}
                            </>
                          )}
                          {step.status === 'Done' && (
                            <span className="px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
                              Completed
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}

      {steps.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Target size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No onboarding steps available yet.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
