import React, { useState, useEffect } from 'react';
import { Search, MapPin, Filter, Star, TrendingUp, MessageCircle, User, LogOut, Award, Target, BarChart3 } from 'lucide-react';

interface ApplicantDashboardProps {
  user: any;
  onLogout: () => void;
}

const ApplicantDashboard: React.FC<ApplicantDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('matches');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [spgData, setSpgData] = useState({ skills: 75, performance: 68, growth: 82 });

  const tabs = [
    { id: 'matches', name: 'AI Matches', icon: Target },
    { id: 'spg', name: 'SPG Score', icon: BarChart3 },
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'chat', name: 'AI Assistant', icon: MessageCircle }
  ];

  useEffect(() => {
    if (activeTab === 'matches') {
      fetchMatches();
    } else if (activeTab === 'spg') {
      fetchSPGData();
    }
  }, [activeTab, searchTerm, locationFilter]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/matches?search=${searchTerm}&location=${locationFilter}&user_role=applicant`);
      if (response.ok) {
        const data = await response.json();
        setMatches(data.matches || []);
      }
    } catch (error) {
      // Mock data for demo
      setMatches([
        {
          id: 1,
          company: "TechCorp Solutions",
          role: "Frontend Developer Intern",
          location: "Mumbai",
          matchScore: 92.5,
          requirements: ["React", "JavaScript", "CSS", "HTML"],
          duration: "3 months",
          stipend: "₹25,000",
          description: "Work on cutting-edge web applications",
          equityBoost: true
        },
        {
          id: 2,
          company: "Innovation Labs",
          role: "Data Science Intern",
          location: "Bangalore",
          matchScore: 87.3,
          requirements: ["Python", "Machine Learning", "SQL", "Statistics"],
          duration: "6 months",
          stipend: "₹30,000",
          description: "Analyze large datasets and build ML models",
          equityBoost: false
        },
        {
          id: 3,
          company: "StartupXYZ",
          role: "Full Stack Developer Intern",
          location: "Remote",
          matchScore: 89.1,
          requirements: ["Node.js", "React", "MongoDB", "Express"],
          duration: "4 months",
          stipend: "₹28,000",
          description: "Build scalable web applications",
          equityBoost: true
        }
      ]);
    }
    setLoading(false);
  };

  const fetchSPGData = async () => {
    try {
      const response = await fetch('/api/spg/data');
      if (response.ok) {
        const data = await response.json();
        setSpgData(data.spg_data);
      }
    } catch (error) {
      // Mock data already set
    }
  };

  const renderMatches = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search internships..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option>All Locations</option>
              <option>Mumbai</option>
              <option>Bangalore</option>
              <option>Delhi</option>
              <option>Remote</option>
            </select>
          </div>
        </div>
      </div>

      {/* Matches List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-gray-500 mt-2">Finding your perfect matches...</p>
          </div>
        ) : (
          matches.map((match: any) => (
            <div key={match.id} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{match.role}</h3>
                  <p className="text-gray-600">{match.company}</p>
                  <p className="text-sm text-gray-500 flex items-center mt-1">
                    <MapPin className="h-4 w-4 mr-1" />
                    {match.location}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 mr-1" />
                    <span className="text-lg font-bold text-gray-900">{match.matchScore}%</span>
                    {match.equityBoost && (
                      <span className="ml-2 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Equity Boost
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">Match Score</p>
                </div>
              </div>

              <p className="text-gray-700 mb-4">{match.description}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {match.requirements.map((skill: string, index: number) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div className="flex space-x-4 text-sm text-gray-600">
                  <span>Duration: {match.duration}</span>
                  <span>Stipend: {match.stipend}</span>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Apply Now
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const renderSPG = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold mb-4">SPG Assessment Score</h3>
        <p className="text-gray-600 mb-6">Skills-Performance-Growth tracking with anti-cheat mechanisms</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="12" cy="12" r="10" stroke="#e5e7eb" strokeWidth="2" fill="none" className="w-full h-full" />
                <circle 
                  cx="12" cy="12" r="10" 
                  stroke="#3b82f6" strokeWidth="2" fill="none"
                  strokeDasharray={`${spgData.skills * 0.628} 62.8`}
                  className="w-full h-full"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-900">{spgData.skills}</span>
              </div>
            </div>
            <h4 className="font-semibold text-gray-900">Skills</h4>
            <p className="text-sm text-gray-500">45% weightage</p>
          </div>

          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="12" cy="12" r="10" stroke="#e5e7eb" strokeWidth="2" fill="none" className="w-full h-full" />
                <circle 
                  cx="12" cy="12" r="10" 
                  stroke="#10b981" strokeWidth="2" fill="none"
                  strokeDasharray={`${spgData.performance * 0.628} 62.8`}
                  className="w-full h-full"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-900">{spgData.performance}</span>
              </div>
            </div>
            <h4 className="font-semibold text-gray-900">Performance</h4>
            <p className="text-sm text-gray-500">25% weightage (capped)</p>
          </div>

          <div className="text-center">
            <div className="relative w-24 h-24 mx-auto mb-3">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="12" cy="12" r="10" stroke="#e5e7eb" strokeWidth="2" fill="none" className="w-full h-full" />
                <circle 
                  cx="12" cy="12" r="10" 
                  stroke="#f59e0b" strokeWidth="2" fill="none"
                  strokeDasharray={`${spgData.growth * 0.628} 62.8`}
                  className="w-full h-full"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-900">{spgData.growth}</span>
              </div>
            </div>
            <h4 className="font-semibold text-gray-900">Growth</h4>
            <p className="text-sm text-gray-500">30% weightage</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2">Anti-Cheat Protection</h4>
          <p className="text-blue-800 text-sm">
            Our SPG system includes two-question verification and performance caps to ensure fair assessment.
            Performance weightage is limited to 25% to prevent gaming the system.
          </p>
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-xl font-semibold mb-4">Profile Management</h3>
      <p className="text-gray-600">Update your profile information to improve AI matching accuracy.</p>
      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600">Profile completion: 75%</p>
        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
        </div>
      </div>
    </div>
  );

  const renderChat = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-xl font-semibold mb-4">AI Career Assistant</h3>
      <div className="h-64 bg-gray-50 rounded-lg p-4 mb-4 overflow-y-auto">
        <div className="space-y-3">
          <div className="bg-blue-100 p-3 rounded-lg">
            <p className="text-sm">Hi! I'm your AI career assistant. I can help you with interview preparation, resume building, and career guidance. What would you like to know?</p>
          </div>
        </div>
      </div>
      <div className="flex">
        <input
          type="text"
          placeholder="Ask me anything about your career..."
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
              <Award className="h-8 w-8 text-blue-600 mr-2" />
              <h1 className="text-xl font-bold text-gray-900">PMInternAI</h1>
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
        {activeTab === 'matches' && renderMatches()}
        {activeTab === 'spg' && renderSPG()}
        {activeTab === 'profile' && renderProfile()}
        {activeTab === 'chat' && renderChat()}
      </div>
    </div>
  );
};

export default ApplicantDashboard;