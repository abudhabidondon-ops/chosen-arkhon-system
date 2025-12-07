import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Zap } from 'lucide-react';

interface Country {
  id: string;
  name: string;
  code: string;
}

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [countries, setCountries] = useState<Country[]>([]);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    country: '',
    whatsappNumber: '',
    jcId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCountries();
  }, []);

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

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      await signUp(
        formData.email,
        formData.password,
        formData.fullName,
        formData.country,
        formData.whatsappNumber,
        formData.jcId
      );
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  }

  const demoAccounts = [
    { role: 'Admin', email: 'admin@chosen.com', name: 'Admin User', color: 'bg-red-50 border-red-200 hover:bg-red-100' },
    { role: 'Leader', email: 'leader@chosen.com', name: 'Leader User', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100' },
    { role: 'Member', email: 'member@chosen.com', name: 'Member User', color: 'bg-green-50 border-green-200 hover:bg-green-100' },
  ];

  function fillDemoAccount(account: typeof demoAccounts[0]) {
    setFormData({
      email: account.email,
      password: 'Demo123!',
      confirmPassword: 'Demo123!',
      fullName: account.name,
      country: 'Philippines',
      whatsappNumber: '+639123456789',
      jcId: '',
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Zap size={40} className="text-blue-600" />
            </div>
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <p className="text-gray-600 text-sm mt-2">Join CHOSEN ARKHON</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <form onSubmit={handleSignup} className="space-y-4">
            <Input
              label="Full Name"
              type="text"
              name="fullName"
              placeholder="Your name"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
            <Input
              label="Email"
              type="email"
              name="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
              <select
                name="country"
                value={formData.country}
                onChange={handleChange}
                required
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
            <Input
              label="WhatsApp Number"
              type="tel"
              name="whatsappNumber"
              placeholder="+63 9XX XXX XXXX"
              value={formData.whatsappNumber}
              onChange={handleChange}
            />
            <Input
              label="JC ID"
              type="text"
              name="jcId"
              placeholder="Your JC ID"
              value={formData.jcId}
              onChange={handleChange}
            />
            <Input
              label="Password"
              type="password"
              name="password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
                  {error && <p className="text-red-500 text-sm">{error}</p>}
                  <Button type="submit" loading={loading} className="w-full">
                    Create Account
                  </Button>
                  <p className="text-center text-sm text-gray-600">
                    May account na?{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      Sign In
                    </button>
                  </p>
                </form>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Quick Setup</h3>
                <p className="text-xs text-gray-600 mb-3">
                  Create demo accounts:
                </p>
                <div className="space-y-2">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.role}
                      type="button"
                      onClick={() => fillDemoAccount(account)}
                      className={`w-full p-3 rounded-lg border-2 text-left transition-colors ${account.color}`}
                    >
                      <p className="font-semibold text-sm text-gray-900">{account.role}</p>
                      <p className="text-xs text-gray-600 mt-1">{account.email}</p>
                    </button>
                  ))}
                </div>
                <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-xs text-gray-700">
                    Click to auto-fill form, then submit to create account.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
