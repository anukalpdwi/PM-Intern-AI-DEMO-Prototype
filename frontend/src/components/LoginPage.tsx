import React, { useState } from 'react';
import { Brain, Users, Building, Shield, Eye, EyeOff } from 'lucide-react';

interface LoginPageProps {
  onLogin: (userData: any) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState('applicant');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const roles = [
    { id: 'applicant', name: 'Applicant', icon: Users, color: 'bg-blue-500', description: 'Find your perfect internship' },
    { id: 'company', name: 'Company', icon: Building, color: 'bg-green-500', description: 'Discover talented candidates' },
    { id: 'admin', name: 'Admin', icon: Shield, color: 'bg-purple-500', description: 'Manage platform operations' }
  ];

  const demoCredentials = {
    applicant: { email: 'demo@applicant.com', password: 'demo123' },
    company: { email: 'demo@company.com', password: 'demo123' },
    admin: { email: 'demo@admin.com', password: 'demo123' }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          role: selectedRole
        }),
      });

      if (response.ok) {
        const data = await response.json();
        onLogin(data.user);
      } else {
        const errorData = await response.json();
        setError(errorData.detail || 'Login failed');
      }
    } catch (error) {
      // For demo purposes, use mock authentication
      const demo = demoCredentials[selectedRole as keyof typeof demoCredentials];
      if (email === demo.email && password === demo.password) {
        onLogin({
          id: selectedRole === 'applicant' ? 1 : selectedRole === 'company' ? 2 : 3,
          name: `Demo ${selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}`,
          email: email,
          role: selectedRole
        });
      } else {
        setError('Invalid credentials. Use demo credentials for testing.');
      }
    }

    setLoading(false);
  };

  const loadDemoCredentials = (role: string) => {
    const demo = demoCredentials[role as keyof typeof demoCredentials];
    setEmail(demo.email);
    setPassword(demo.password);
    setSelectedRole(role);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center items-center mb-4">
            <Brain className="h-12 w-12 text-blue-600 mr-2" />
            <h1 className="text-3xl font-bold text-gray-900">PMInternAI</h1>
          </div>
          <p className="text-gray-600">AI-Powered Equitable Internship Platform</p>
          <p className="text-sm text-blue-600 mt-2">40%+ Representation for Rural/SC/ST/OBC</p>
        </div>

        {/* Role Selection */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 text-center">Select Your Role</h3>
          <div className="grid grid-cols-1 gap-3">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                    selectedRole === role.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${role.color} text-white`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-gray-900">{role.name}</div>
                      <div className="text-sm text-gray-500">{role.description}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your email"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <div className="mt-1 relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full px-3 py-2 pr-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-gray-400" />
                ) : (
                  <Eye className="h-5 w-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Credentials */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Demo Credentials</h4>
          <div className="space-y-2">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => loadDemoCredentials(role.id)}
                className="w-full text-left text-xs text-gray-600 hover:text-blue-600 hover:bg-white p-2 rounded transition-colors"
              >
                <strong>{role.name}:</strong> {demoCredentials[role.id as keyof typeof demoCredentials].email} / {demoCredentials[role.id as keyof typeof demoCredentials].password}
              </button>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="text-center text-xs text-gray-500 space-y-1">
          <p>🔗 Blockchain Verification • 🎯 Fair AI Matching • 🥽 Metaverse Prep</p>
          <p>✨ SPG Engine • 🛡️ Bias Auditing • 📊 Real-time Analytics</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;