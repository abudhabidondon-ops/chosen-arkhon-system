import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Plus, Phone, MessageCircle, Calendar, TrendingUp } from 'lucide-react';

interface Prospect {
  id: string;
  full_name: string;
  phone?: string;
  email?: string;
  country?: string;
  channel?: string;
  interest_level?: string;
  status: string;
  last_contact_date?: string;
  next_follow_up_date?: string;
  notes?: string;
}

interface Country {
  id: string;
  name: string;
  code: string;
}

export function ProspectsPage() {
  const { user } = useAuth();
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [filteredProspects, setFilteredProspects] = useState<Prospect[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    country: '',
    channel: 'Facebook',
    interest_level: 'Warm',
    notes: '',
  });

  useEffect(() => {
    fetchProspects();
    fetchCountries();
  }, [user]);

  useEffect(() => {
    if (filterStatus === 'All') {
      setFilteredProspects(prospects);
    } else {
      setFilteredProspects(prospects.filter(p => p.status === filterStatus));
    }
  }, [filterStatus, prospects]);

  async function fetchCountries() {
    try {
      const { data, error } = await supabase
        .from('countries')
        .select('id, name, code')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setCountries(data || []);
    } catch (error) {
      console.error('Error fetching countries:', error);
    }
  }

  async function fetchProspects() {
    try {
      const { data, error } = await supabase
        .from('prospects')
        .select('*')
        .eq('assigned_to_user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProspects(data || []);
      setFilteredProspects(data || []);
    } catch (error) {
      console.error('Error fetching prospects:', error);
    }
  }

  async function handleAddProspect(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase.from('prospects').insert({
        ...formData,
        assigned_to_user_id: user?.id,
        status: 'New',
      });

      if (error) throw error;

      await supabase.from('points_transactions').insert({
        user_id: user?.id,
        source_type: 'ProspectAdded',
        points: 1,
        description: `Added prospect: ${formData.full_name}`,
      });

      setIsAddModalOpen(false);
      setFormData({
        full_name: '',
        phone: '',
        email: '',
        country: '',
        channel: 'Facebook',
        interest_level: 'Warm',
        notes: '',
      });
      fetchProspects();
    } catch (error: any) {
      console.error('Error adding prospect:', error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateStatus(prospectId: string, newStatus: string) {
    try {
      const { error } = await supabase
        .from('prospects')
        .update({ status: newStatus })
        .eq('id', prospectId);

      if (error) throw error;
      fetchProspects();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  }

  const statusColors: Record<string, string> = {
    New: 'bg-blue-100 text-blue-800',
    Contacted: 'bg-yellow-100 text-yellow-800',
    FollowUp: 'bg-orange-100 text-orange-800',
    NotInterested: 'bg-gray-100 text-gray-800',
    Joined: 'bg-green-100 text-green-800',
  };

  const interestColors: Record<string, string> = {
    Hot: 'bg-red-100 text-red-800',
    Warm: 'bg-yellow-100 text-yellow-800',
    Cold: 'bg-blue-100 text-blue-800',
  };

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prospect List</h1>
          <p className="text-gray-600 text-sm mt-1">CHOSEN ARKHON Pipeline</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="w-full sm:w-auto">
          <Plus size={20} />
          Add Prospect
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['All', 'New', 'Contacted', 'FollowUp', 'NotInterested', 'Joined'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {status === 'FollowUp' ? 'Follow Up' : status === 'NotInterested' ? 'Not Interested' : status}
          </button>
        ))}
      </div>

      {filteredProspects.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <TrendingUp size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">Wala pang prospects. Start adding now!</p>
            <Button onClick={() => setIsAddModalOpen(true)} className="mt-4">
              Add Your First Prospect
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProspects.map((prospect) => (
            <Card key={prospect.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg text-gray-900">{prospect.full_name}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[prospect.status]}`}>
                    {prospect.status}
                  </span>
                </div>

                {prospect.interest_level && (
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${interestColors[prospect.interest_level]}`}>
                    {prospect.interest_level}
                  </span>
                )}

                <div className="space-y-1 text-sm text-gray-600">
                  {prospect.phone && <p>📱 {prospect.phone}</p>}
                  {prospect.email && <p>📧 {prospect.email}</p>}
                  {prospect.country && <p>🌍 {prospect.country}</p>}
                  {prospect.channel && <p>📢 Via: {prospect.channel}</p>}
                </div>

                {prospect.next_follow_up_date && (
                  <p className="text-sm text-orange-600 font-medium">
                    📅 Follow-up: {new Date(prospect.next_follow_up_date).toLocaleDateString()}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleUpdateStatus(prospect.id, 'Contacted')}
                  >
                    <Phone size={16} />
                    Contact
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleUpdateStatus(prospect.id, 'FollowUp')}
                  >
                    <Calendar size={16} />
                    Follow Up
                  </Button>
                </div>

                {prospect.status !== 'Joined' && (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleUpdateStatus(prospect.id, 'Joined')}
                  >
                    Mark as Joined
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Prospect"
      >
        <form onSubmit={handleAddProspect} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="Juan Dela Cruz"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            required
          />
          <Input
            label="Phone"
            placeholder="+63 9XX XXX XXXX"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            placeholder="email@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
            <select
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Country</option>
              {countries.map((country) => (
                <option key={country.id} value={country.name}>
                  {country.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Channel</label>
            <select
              value={formData.channel}
              onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Facebook">Facebook</option>
              <option value="TikTok">TikTok</option>
              <option value="Referral">Referral</option>
              <option value="Event">Event</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Interest Level</label>
            <select
              value={formData.interest_level}
              onChange={(e) => setFormData({ ...formData, interest_level: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Hot">Hot</option>
              <option value="Warm">Warm</option>
              <option value="Cold">Cold</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Add notes about this prospect..."
            />
          </div>

          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsAddModalOpen(false)} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" loading={loading} className="flex-1">
              Add Prospect
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
