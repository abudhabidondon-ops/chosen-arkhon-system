import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Zap } from 'lucide-react';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signIn(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  }

  const demoAccounts = [
    { role: 'Admin', email: 'admin@chosen.com', color: 'bg-red-50 border-red-200 hover:bg-red-100' },
    { role: 'Leader', email: 'leader@chosen.com', color: 'bg-blue-50 border-blue-200 hover:bg-blue-100' },
    { role: 'Member', email: 'member@chosen.com', color: 'bg-green-50 border-green-200 hover:bg-green-100' },
  ];

  function fillDemoCredentials(demoEmail: string) {
    setEmail(demoEmail);
    setPassword('demo123!');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <Card className="w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Zap size={40} className="text-blue-600" />
            </div>
            <CardTitle className="text-2xl">CHOSEN ARKHON</CardTitle>
            <p className="text-gray-600 text-sm mt-2">Team System</p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Login</h3>
                <form onSubmit={handleLogin} className="space-y-4">
                  <Input
                    label="Email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  {error && <p className="text-red-500 text-sm">{error}</p>}
                  <Button type="submit" loading={loading} className="w-full">
                    Login
                  </Button>
                  <p className="text-center text-sm text-gray-600">
                    Wala pang account?{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/signup')}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      Create Account
                    </button>
                  </p>
                </form>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Demo Accounts</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Try different roles with these demo accounts:
                </p>
                <div className="space-y-3">
                  {demoAccounts.map((account) => (
                    <button
                      key={account.role}
                      type="button"
                      onClick={() => fillDemoCredentials(account.email)}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-colors ${account.color}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-semibold text-gray-900">{account.role}</p>
                          <p className="text-sm text-gray-600 mt-1">{account.email}</p>
                          <p className="text-xs text-gray-500 mt-1">Password: demo123!</p>
                        </div>
                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                          Click to fill
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-gray-700">
                    <strong>Note:</strong> First time using demo accounts? Go to{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/signup')}
                      className="text-blue-600 hover:underline font-semibold"
                    >
                      Sign Up
                    </button>
                    {' '}to create them first.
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
