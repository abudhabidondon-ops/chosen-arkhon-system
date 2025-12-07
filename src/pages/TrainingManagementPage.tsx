import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react';

interface TrainingItem {
  id: string;
  title: string;
  type: string;
  level: string;
  topic: string;
  duration_minutes?: number;
  url?: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

export function TrainingManagementPage() {
  const { user } = useAuth();
  const [trainings, setTrainings] = useState<TrainingItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<TrainingItem | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    type: 'Video',
    level: 'Beginner',
    topic: 'Mindset',
    duration_minutes: '',
    url: '',
    description: '',
    is_active: true,
  });

  useEffect(() => {
    fetchTrainings();
  }, []);

  async function fetchTrainings() {
    try {
      const { data, error } = await supabase
        .from('training_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTrainings(data || []);
    } catch (error) {
      console.error('Error fetching trainings:', error);
    }
  }

  function openModal(training?: TrainingItem) {
    if (training) {
      setEditingTraining(training);
      setFormData({
        title: training.title,
        type: training.type,
        level: training.level,
        topic: training.topic,
        duration_minutes: training.duration_minutes?.toString() || '',
        url: training.url || '',
        description: training.description || '',
        is_active: training.is_active,
      });
    } else {
      setEditingTraining(null);
      setFormData({
        title: '',
        type: 'Video',
        level: 'Beginner',
        topic: 'Mindset',
        duration_minutes: '',
        url: '',
        description: '',
        is_active: true,
      });
    }
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingTraining(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const payload = {
        title: formData.title,
        type: formData.type,
        level: formData.level,
        topic: formData.topic,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        url: formData.url || null,
        description: formData.description || null,
        is_active: formData.is_active,
      };

      if (editingTraining) {
        const { error } = await supabase
          .from('training_items')
          .update(payload)
          .eq('id', editingTraining.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('training_items')
          .insert([payload]);

        if (error) throw error;
      }

      fetchTrainings();
      closeModal();
    } catch (error) {
      console.error('Error saving training:', error);
      alert('Failed to save training module');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this training module?')) return;

    try {
      const { error } = await supabase
        .from('training_items')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchTrainings();
    } catch (error) {
      console.error('Error deleting training:', error);
      alert('Failed to delete training module');
    }
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Training Management</h1>
          <p className="text-gray-600 text-sm mt-1">Create and manage training modules</p>
        </div>
        <Button onClick={() => openModal()}>
          <Plus size={20} />
          Add Training
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {trainings.map((training) => (
          <Card key={training.id} className={!training.is_active ? 'opacity-60' : ''}>
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between">
                <BookOpen className="text-blue-600" size={24} />
                <div className="flex gap-2">
                  <button
                    onClick={() => openModal(training)}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(training.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <h3 className="font-bold text-lg text-gray-900">{training.title}</h3>

              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-gray-100 px-2 py-1 rounded">{training.type}</span>
                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">{training.level}</span>
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">{training.topic}</span>
              </div>

              {training.duration_minutes && (
                <p className="text-sm text-gray-600">Duration: {training.duration_minutes} minutes</p>
              )}

              {training.description && (
                <p className="text-sm text-gray-600 line-clamp-2">{training.description}</p>
              )}

              {training.url && training.url !== '#' && (
                <a
                  href={training.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline truncate block"
                >
                  View content →
                </a>
              )}

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{training.is_active ? '✓ Active' : '✗ Inactive'}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {trainings.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">No training modules yet. Click "Add Training" to create one.</p>
          </CardContent>
        </Card>
      )}

      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingTraining ? 'Edit Training' : 'Add Training'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="e.g., Introduction to Mindset"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="Video">Video</option>
                <option value="PDF">PDF</option>
                <option value="Script">Script</option>
                <option value="Checklist">Checklist</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Level *</label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Topic *</label>
            <select
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="Mindset">Mindset</option>
              <option value="Prospecting">Prospecting</option>
              <option value="Closing">Closing</option>
              <option value="SocialMedia">Social Media</option>
              <option value="Duplication">Duplication</option>
              <option value="ProductTraining">Product Training</option>
              <option value="Leadership">Leadership</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              URL {formData.type === 'Video' && <span className="text-red-500">*</span>}
            </label>
            <Input
              type="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://youtube.com/watch?v=... or https://drive.google.com/..."
              required={formData.type === 'Video'}
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.type === 'Video'
                ? 'Required: YouTube, Google Drive, or any video hosting link'
                : 'Link to video, PDF, or other resource'}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
            <Input
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
              placeholder="e.g., 15"
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Brief description of the training content..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="is_active" className="text-sm text-gray-700">
              Active (visible to members)
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              {editingTraining ? 'Update' : 'Create'} Training
            </Button>
            <Button type="button" variant="outline" onClick={closeModal}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
