import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, MessageCircle, Building, LogOut, Award, Target, BarChart3, Search, Filter } from 'lucide-react';

interface CompanyDashboardProps {
  user: any;
  onLogout: () => void;
}

const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('candidates');
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All Categories');

  const tabs = [
    { id: 'candidates', name: 'AI Matched Candidates', icon: Users },
    { id: 'analytics', name: 'Diversity Analytics', icon: BarChart3 },
    { id: 'internships', name: 'Manage Internships', icon: Target },
    { id: 'chat', name: 'AI Assistant', icon: MessageCircle }
  ];

  useEffect(() => {
    if (activeTab === 'candidates') {
      fetchCandidates();
    }
  }, [activeTab, searchTerm, categoryFilter]);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/matches?search=${searchTerm}&category=${categoryFilter}&user_role=company`);
      if (response.ok) {
        const data = await response.json();
        setCandidates(data.matches || []);
      }
    } catch (error) {
      // Mock data for demo
      setCandidates([
        {
          id: 1,
          name: "Priya Sharma",
          location: "Rural Maharashtra",
          category: "Rural",
          matchScore: 94.2,
          skills: ["React", "Node.js", "Python", "JavaScript", "CSS"],
          spgScore: 87,
          education: "B.Tech Computer Science",
          experience: "2 internships, 3 projects",
          equityBoost: true
        },
        {
          id: 2,
          name: "Rajesh Kumar",
          location: "Uttar Pradesh",
          category: "SC",
          matchScore: 89.5,
          skills: ["Java", "Spring", "MySQL", "Android", "Git"],
          spgScore: 84,
          education: "B.E. Software Engineering",
          experience: "1 internship, 4 projects",
          equityBoost: true
        },
        {
          id: 3,
          name: "Anita Patel",
          location: "Gujarat",
          category: "ST",
          matchScore: 92.1,
          skills: ["Flutter", "Dart", "Firebase", "Mobile Development"],
          spgScore: 91,
          education: "BCA",
          experience: "Multiple personal projects",
          equityBoost: true
        }
      ]);
    }
    setLoading(false);
  };

  const renderCandidates = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option>All Categories</option>
              <option>Rural</option>
              <option>SC</option>
              <option>ST</option>
              <option>OBC</option>
              <option>General</option>
            </select>
          </div>
        </div>
      </div>

      {/* Candidates List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 mt-2">Finding the best candidates...</p>
          </div>
        ) : (
          candidates.map((candidate: any) => (
            <div key={candidate.id} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{candidate.name}</h3>
                  <p className="text-gray-600">{candidate.education}</p>
                  <p className="text-sm text-gray-500">{candidate.location}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center">
                    <span className="text-lg font-bold text-gray-900">{candidate.matchScore}%</span>
                    {candidate.equityBoost && (
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Equity Boost
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">Match Score</p>
                  <div className="mt-1">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      candidate.category === 'Rural' ? 'bg-blue-100 text-blue-800' :
                      candidate.category === 'SC' ? 'bg-green-100 text-green-800' :
                      candidate.category === 'ST' ? 'bg-yellow-100 text-yellow-800' :
                      candidate.category === 'OBC' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {candidate.category}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-gray-700 mb-4">{candidate.experience}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {candidate.skills.map((skill: string, index: number) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  <span>SPG Score: {candidate.spgScore}/100</span>
                </div>
                <div className="space-x-2">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    View Profile
                  </button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    Shortlist
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold mb-4">Diversity & Equity Analytics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">78%</div>
            <div className="text-sm text-gray-600">Equity Score</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">42.3%</div>
            <div className="text-sm text-gray-600">Rural/SC/ST/OBC</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">32</div>
            <div className="text-sm text-gray-600">Active Applications</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">5</div>
            <div className="text-sm text-gray-600">Open Positions</div>
          </div>
        </div>

        <div className="p-4 bg-green-50 rounded-lg">
          <h4 className="font-semibold text-green-900 mb-2">Equity Target Achievement</h4>
          <p className="text-green-800 text-sm">
            Your current equity representation (42.3%) exceeds the platform target of 40%. 
            This demonstrates your commitment to inclusive hiring practices.
          </p>
        </div>
      </div>
    </div>
  );

  const renderInternships = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-xl font-semibold mb-4">Manage Internships</h3>
      <p className="text-gray-600 mb-4">Create and manage your internship postings.</p>
      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
        Create New Internship
      </button>
    </div>
  );

  const renderChat = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-xl font-semibold mb-4">AI Recruitment Assistant</h3>
      <div className="h-64 bg-gray-50 rounded-lg p-4 mb-4 overflow-y-auto">
        <div className="space-y-3">
          <div className="bg-blue-100 p-3 rounded-lg">
            <p className="text-sm">Hello! I can help you with recruitment strategies, candidate evaluation, diversity metrics, and bias mitigation. What would you like to know?</p>
          </div>
        </div>
      </div>
      <div className="flex">
        <input
          type="text"
          placeholder="Ask about recruitment best practices..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button className="px-4 py-2 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700">
          Send
        </button>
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
              <Building className="h-8 w-8 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">PMInternAI - Company Portal</h1>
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
        {activeTab === 'candidates' && renderCandidates()}
        {activeTab === 'analytics' && renderAnalytics()}
        {activeTab === 'internships' && renderInternships()}
        {activeTab === 'chat' && renderChat()}
      </div>
    </div>
  );
};

export default CompanyDashboard;