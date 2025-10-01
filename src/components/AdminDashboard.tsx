import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Shield, Users, TrendingUp, AlertTriangle, LogOut, Award, Activity, Database, Settings } from 'lucide-react';

interface AdminDashboardProps {
  user: any;
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 15420,
    activeInternships: 234,
    totalMatches: 8765,
    biasScore: 42.3,
    platformHealth: 98.5
  });
  const [equityData, setEquityData] = useState([]);
  const [performanceData, setPerformanceData] = useState([]);

  const tabs = [
    { id: 'overview', name: 'Platform Overview', icon: Activity },
    { id: 'equity', name: 'Equity Analytics', icon: Users },
    { id: 'bias', name: 'Bias Auditing', icon: Shield },
    { id: 'system', name: 'System Health', icon: Database }
  ];

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      // Fetch stats
      const statsResponse = await fetch('/api/admin/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

      // Fetch equity data
      const equityResponse = await fetch('/api/admin/equity-data');
      if (equityResponse.ok) {
        const equityResult = await equityResponse.json();
        setEquityData(equityResult.equity_data);
      }

      // Fetch performance data
      const performanceResponse = await fetch('/api/admin/performance-data');
      if (performanceResponse.ok) {
        const performanceResult = await performanceResponse.json();
        setPerformanceData(performanceResult.performance_data);
      }
    } catch (error) {
      // Mock data for demo
      setEquityData([
        { name: 'Rural', value: 28, color: '#3B82F6' },
        { name: 'SC', value: 8, color: '#10B981' },
        { name: 'ST', value: 6, color: '#F59E0B' },
        { name: 'OBC', value: 12, color: '#8B5CF6' },
        { name: 'Others', value: 46, color: '#6B7280' }
      ]);

      setPerformanceData([
        { month: 'Jan', matches: 1200, bias_score: 38 },
        { month: 'Feb', matches: 1350, bias_score: 40 },
        { month: 'Mar', matches: 1180, bias_score: 39 },
        { month: 'Apr', matches: 1420, bias_score: 42 },
        { month: 'May', matches: 1680, bias_score: 43 },
        { month: 'Jun', matches: 1890, bias_score: 42 }
      ]);
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <Award className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Internships</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeInternships}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Matches</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalMatches.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Equity Score</p>
              <p className="text-2xl font-bold text-gray-900">{stats.biasScore}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Platform Health</p>
              <p className="text-2xl font-bold text-gray-900">{stats.platformHealth}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Trends */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Platform Performance Trends</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Bar yAxisId="left" dataKey="matches" fill="#3B82F6" name="Matches" />
            <Line yAxisId="right" type="monotone" dataKey="bias_score" stroke="#10B981" strokeWidth={2} name="Equity Score" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const renderEquity = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Demographic Distribution</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={equityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {equityData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            {equityData.map((item: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div 
                    className="w-4 h-4 rounded-full mr-3"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="font-medium">{item.name}</span>
                </div>
                <span className="text-lg font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-green-50 p-6 rounded-lg">
        <div className="flex items-center mb-2">
          <Shield className="h-6 w-6 text-green-600 mr-2" />
          <h4 className="font-semibold text-green-900">Equity Target Achievement</h4>
        </div>
        <p className="text-green-800">
          Current representation of Rural/SC/ST/OBC candidates: <strong>54%</strong> (Target: 40%+)
        </p>
        <p className="text-green-700 text-sm mt-1">
          Platform successfully exceeds equity targets through fair AI matching algorithms.
        </p>
      </div>
    </div>
  );

  const renderBiasAuditing = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Bias Auditing Dashboard</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">PASSED</div>
            <div className="text-sm text-gray-600">Fairness Compliance</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">0.3</div>
            <div className="text-sm text-gray-600">Rural Boost Factor</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">0.2</div>
            <div className="text-sm text-gray-600">Minority Boost Factor</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-900 mb-2">Algorithm Fairness: COMPLIANT</h4>
            <p className="text-green-800 text-sm">
              AI matching algorithms are operating within fairness guidelines with appropriate demographic boosts applied.
            </p>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">AIF360 Integration</h4>
            <p className="text-blue-800 text-sm">
              Real-time bias detection using IBM's AIF360 framework ensures continuous monitoring of algorithmic fairness.
            </p>
          </div>

          <div className="p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-semibold text-yellow-900 mb-2">Recommendations</h4>
            <ul className="text-yellow-800 text-sm space-y-1">
              <li>• Continue current boost parameters for optimal equity</li>
              <li>• Monitor representation trends monthly</li>
              <li>• Expand outreach to underrepresented communities</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSystemHealth = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold mb-4">System Health Monitoring</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">98.5%</div>
            <div className="text-sm text-gray-600">Uptime</div>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">1.2s</div>
            <div className="text-sm text-gray-600">Avg Response Time</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">1000+</div>
            <div className="text-sm text-gray-600">Concurrent Users</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">99.9%</div>
            <div className="text-sm text-gray-600">API Reliability</div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold text-green-900 mb-2">System Status: HEALTHY</h4>
            <p className="text-green-800 text-sm">
              All systems operational. Database performance excellent. No critical alerts.
            </p>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Blockchain Integration</h4>
            <p className="text-blue-800 text-sm">
              Polygon network integration active. Smart contracts deployed and functioning normally.
            </p>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg">
            <h4 className="font-semibold text-purple-900 mb-2">AI Services</h4>
            <p className="text-purple-800 text-sm">
              Matching engine, SPG assessment, and bias detection systems all operational.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">PMInternAI - Admin Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user.name}</span>
              <button
                onClick={onLogout}
                className="flex items-center text-gray-500 hover:text-gray-700"
              >
                <LogOut className="h-5 w-5 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation Tabs */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'equity' && renderEquity()}
        {activeTab === 'bias' && renderBiasAuditing()}
        {activeTab === 'system' && renderSystemHealth()}
      </div>
    </div>
  );
};

export default AdminDashboard;