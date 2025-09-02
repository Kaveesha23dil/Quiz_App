import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import QuizManager from '../components/QuizManager';
import ThemeToggle from '../components/ThemeToggle';
import { initializeSampleData } from '../utils/quizStorage';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [showQuizSelectionModal, setShowQuizSelectionModal] = useState(false);
  const [recentQuizzes, setRecentQuizzes] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalQuizzes: 0,
    totalAttempts: 0,
    activeUsers: 0
  });
  const [settings, setSettings] = useState({
    // System Settings
    siteName: 'Quiz Master',
    siteDescription: 'Interactive Learning Platform',
    maintenanceMode: false,
    allowRegistrations: true,
    
    // Quiz Settings
    defaultQuizDuration: 30,
    maxQuestionsPerQuiz: 50,
    passingScore: 70,
    allowRetakes: true,
    showAnswersAfterSubmission: true,
    randomizeQuestions: false,
    
    // User Settings
    requireEmailVerification: false,
    sessionTimeout: 60,
    maxLoginAttempts: 5,
    passwordMinLength: 6,
    
    // Appearance Settings
    theme: 'light',
    primaryColor: '#6366f1',
    enableAnimations: true,
    compactMode: false,
    
    // Notifications
    emailNotifications: true,
    systemAlerts: true,
    maintenanceAlerts: false,
    
    // Security Settings
    twoFactorAuth: false,
    ipWhitelist: '',
    sessionSecurity: 'standard'
  });
  const [activeSettingsTab, setActiveSettingsTab] = useState('system');

  useEffect(() => {
    // Initialize sample data
    initializeSampleData();
    
    // Load users from localStorage
    const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const regularUsers = savedUsers.filter(u => u.role === 'user');
    setUsers(regularUsers);
    
    // Load settings from localStorage
    const savedSettings = JSON.parse(localStorage.getItem('adminSettings') || '{}');
    setSettings(prev => ({ ...prev, ...savedSettings }));
    
    // Load quizzes to get actual count
    const savedQuizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    
    // Load recent quizzes (sort by creation date, get last 6)
    const sortedQuizzes = savedQuizzes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setRecentQuizzes(sortedQuizzes.slice(0, 6));
    
    // Calculate stats
    setStats({
      totalUsers: regularUsers.length,
      totalQuizzes: savedQuizzes.length,
      totalAttempts: regularUsers.length * 3, // Mock data
      activeUsers: Math.floor(regularUsers.length * 0.7) // Mock data
    });
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  const deleteUser = (userId) => {
    const savedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    const updatedUsers = savedUsers.filter(u => u.id !== userId);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    setUsers(updatedUsers.filter(u => u.role === 'user'));
    
    // Update stats
    const regularUsers = updatedUsers.filter(u => u.role === 'user');
    setStats(prev => ({
      ...prev,
      totalUsers: regularUsers.length,
      activeUsers: Math.floor(regularUsers.length * 0.7)
    }));
  };

  const formatDate = (dateString) => {
    try {
      return dateString ? new Date(dateString).toLocaleDateString() : 'Unknown';
    } catch {
      return 'Invalid Date';
    }
  };

  const handleSettingChange = (key, value) => {
    const updatedSettings = { ...settings, [key]: value };
    setSettings(updatedSettings);
    localStorage.setItem('adminSettings', JSON.stringify(updatedSettings));
  };

  const resetSettings = () => {
    const defaultSettings = {
      siteName: 'Quiz Master',
      siteDescription: 'Interactive Learning Platform',
      maintenanceMode: false,
      allowRegistrations: true,
      defaultQuizDuration: 30,
      maxQuestionsPerQuiz: 50,
      passingScore: 70,
      allowRetakes: true,
      showAnswersAfterSubmission: true,
      randomizeQuestions: false,
      requireEmailVerification: false,
      sessionTimeout: 60,
      maxLoginAttempts: 5,
      passwordMinLength: 6,
      theme: 'light',
      primaryColor: '#6366f1',
      enableAnimations: true,
      compactMode: false,
      emailNotifications: true,
      systemAlerts: true,
      maintenanceAlerts: false,
      twoFactorAuth: false,
      ipWhitelist: '',
      sessionSecurity: 'standard'
    };
    setSettings(defaultSettings);
    localStorage.setItem('adminSettings', JSON.stringify(defaultSettings));
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'quiz-master-settings.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const sidebarItems = [
    { id: 'overview', icon: '📊', label: 'Overview' },
    { id: 'users', icon: '👥', label: 'User Management' },
    { id: 'quizzes', icon: '📝', label: 'Quiz Management' },
    { id: 'analytics', icon: '📈', label: 'Analytics' },
    { id: 'settings', icon: '⚙️', label: 'Settings' }
  ];

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="group relative bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-3xl p-8 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 hover:-rotate-1 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="absolute -top-10 -right-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-semibold mb-2">Total Users</p>
              <p className="text-4xl font-bold mb-1">{stats.totalUsers}</p>
              <p className="text-blue-200 text-xs">+12% from last month</p>
            </div>
            <div className="text-5xl opacity-70 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">
              👥
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-300 to-indigo-300 rounded-b-3xl"></div>
        </div>
        
        <div className="group relative bg-gradient-to-br from-green-500 via-emerald-600 to-green-600 rounded-3xl p-8 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 hover:rotate-1 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="absolute -top-10 -right-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-semibold mb-2">Total Quizzes</p>
              <p className="text-4xl font-bold mb-1">{stats.totalQuizzes}</p>
              <p className="text-green-200 text-xs">+3 new this week</p>
            </div>
            <div className="text-5xl opacity-70 group-hover:scale-125 group-hover:-rotate-12 transition-all duration-500">
              📝
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-green-300 to-emerald-300 rounded-b-3xl"></div>
        </div>
        
        <div className="group relative bg-gradient-to-br from-purple-500 via-violet-600 to-purple-600 rounded-3xl p-8 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 hover:-rotate-1 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="absolute -top-10 -right-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-semibold mb-2">Quiz Attempts</p>
              <p className="text-4xl font-bold mb-1">{stats.totalAttempts}</p>
              <p className="text-purple-200 text-xs">+47% success rate</p>
            </div>
            <div className="text-5xl opacity-70 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">
              🎯
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-purple-300 to-violet-300 rounded-b-3xl"></div>
        </div>
        
        <div className="group relative bg-gradient-to-br from-orange-500 via-red-500 to-orange-600 rounded-3xl p-8 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 hover:rotate-1 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="absolute -top-10 -right-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-semibold mb-2">Active Users</p>
              <p className="text-4xl font-bold mb-1">{stats.activeUsers}</p>
              <p className="text-orange-200 text-xs">Online right now</p>
            </div>
            <div className="text-5xl opacity-70 group-hover:scale-125 group-hover:-rotate-12 transition-all duration-500">
              ⚡
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-orange-300 to-red-300 rounded-b-3xl"></div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
        <div className="flex items-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4">
            <span className="text-white text-xl">⚡</span>
          </div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button 
            onClick={() => setShowQuizSelectionModal(true)}
            className="group p-6 bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100 rounded-2xl border border-blue-200/50 hover:shadow-2xl transform hover:scale-105 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-indigo-600/0 group-hover:from-blue-600/10 group-hover:to-indigo-600/10 rounded-2xl transition-all duration-500"></div>
            <div className="relative z-10">
              <div className="text-4xl mb-4 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">🚀</div>
              <h4 className="font-bold text-gray-800 mb-2 text-lg">Generate Quiz Code</h4>
              <p className="text-gray-600 text-sm leading-relaxed">Generate access code and QR code for quiz sessions</p>
            </div>
            <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-blue-200/30 rounded-full blur-lg group-hover:scale-150 transition-transform duration-500"></div>
          </button>
          
          <button 
            onClick={() => setActiveTab('quizzes')}
            className="group p-6 bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 rounded-2xl border border-green-200/50 hover:shadow-2xl transform hover:scale-105 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-green-600/0 to-emerald-600/0 group-hover:from-green-600/10 group-hover:to-emerald-600/10 rounded-2xl transition-all duration-500"></div>
            <div className="relative z-10">
              <div className="text-4xl mb-4 group-hover:scale-125 group-hover:-rotate-12 transition-all duration-500">📚</div>
              <h4 className="font-bold text-gray-800 mb-2 text-lg">Create New Quiz</h4>
              <p className="text-gray-600 text-sm leading-relaxed">Add a new quiz to the system with custom questions and settings</p>
            </div>
            <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-green-200/30 rounded-full blur-lg group-hover:scale-150 transition-transform duration-500"></div>
          </button>
          
          <button className="group p-6 bg-gradient-to-br from-purple-50 via-pink-50 to-purple-100 rounded-2xl border border-purple-200/50 hover:shadow-2xl transform hover:scale-105 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/0 to-pink-600/0 group-hover:from-purple-600/10 group-hover:to-pink-600/10 rounded-2xl transition-all duration-500"></div>
            <div className="relative z-10">
              <div className="text-4xl mb-4 group-hover:scale-125 group-hover:rotate-12 transition-all duration-500">📊</div>
              <h4 className="font-bold text-gray-800 mb-2 text-lg">Export Reports</h4>
              <p className="text-gray-600 text-sm leading-relaxed">Download comprehensive analytics and detailed reports</p>
            </div>
            <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-purple-200/30 rounded-full blur-lg group-hover:scale-150 transition-transform duration-500"></div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center mr-4">
              <span className="text-white text-xl">🕐</span>
            </div>
            <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">Recent Activity</h3>
          </div>
          <button className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm transition-colors duration-300">View All</button>
        </div>
        <div className="space-y-4">
          {users.slice(0, 5).map((user, index) => (
            <div key={user.id} className="group flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-100 hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300"
                 style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="flex items-center">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold shadow-lg group-hover:shadow-xl transition-shadow duration-300">
                    {(user.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
                </div>
                <div className="ml-4">
                  <p className="font-semibold text-gray-800 text-lg">{user.name || 'Unknown User'}</p>
                  <p className="text-sm text-gray-500">Joined {formatDate(user.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="px-3 py-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-semibold rounded-full">
                  New User
                </div>
                <div className="text-gray-400 group-hover:text-gray-600 transition-colors duration-300">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
          {users.length === 0 && (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 opacity-50">👤</div>
              <p className="text-gray-500 text-lg font-medium">No user activity yet</p>
              <p className="text-gray-400 text-sm">New user registrations will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">User Management</h3>
          <button className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-xl hover:shadow-lg transition-all duration-300">
            + Add User
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                        {(user.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.name || 'Unknown User'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email || 'No email'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(user.createdAt)}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    <button className="text-blue-600 hover:text-blue-900">Edit</button>
                    <button 
                      onClick={() => deleteUser(user.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => {
    const settingsTabs = [
      { id: 'system', icon: '🖥️', label: 'System' },
      { id: 'quiz', icon: '📝', label: 'Quiz Settings' },
      { id: 'users', icon: '👥', label: 'User Settings' },
      { id: 'appearance', icon: '🎨', label: 'Appearance' },
      { id: 'notifications', icon: '🔔', label: 'Notifications' },
      { id: 'security', icon: '🔒', label: 'Security' }
    ];

    const renderSystemSettings = () => (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Site Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) => handleSettingChange('siteName', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Site Description</label>
            <input
              type="text"
              value={settings.siteDescription}
              onChange={(e) => handleSettingChange('siteDescription', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Maintenance Mode</h4>
              <p className="text-sm text-gray-600">Disable site access for maintenance</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => handleSettingChange('maintenanceMode', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Allow Registrations</h4>
              <p className="text-sm text-gray-600">Allow new users to register</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowRegistrations}
                onChange={(e) => handleSettingChange('allowRegistrations', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
        </div>
      </div>
    );

    const renderQuizSettings = () => (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Default Quiz Duration (minutes)</label>
            <input
              type="number"
              value={settings.defaultQuizDuration}
              onChange={(e) => handleSettingChange('defaultQuizDuration', parseInt(e.target.value))}
              min="1"
              max="180"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Max Questions per Quiz</label>
            <input
              type="number"
              value={settings.maxQuestionsPerQuiz}
              onChange={(e) => handleSettingChange('maxQuestionsPerQuiz', parseInt(e.target.value))}
              min="1"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Passing Score (%)</label>
            <input
              type="number"
              value={settings.passingScore}
              onChange={(e) => handleSettingChange('passingScore', parseInt(e.target.value))}
              min="0"
              max="100"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Allow Retakes</h4>
              <p className="text-sm text-gray-600">Allow users to retake failed quizzes</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowRetakes}
                onChange={(e) => handleSettingChange('allowRetakes', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Show Answers After Submission</h4>
              <p className="text-sm text-gray-600">Display correct answers after quiz completion</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showAnswersAfterSubmission}
                onChange={(e) => handleSettingChange('showAnswersAfterSubmission', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Randomize Questions</h4>
              <p className="text-sm text-gray-600">Shuffle question order for each attempt</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.randomizeQuestions}
                onChange={(e) => handleSettingChange('randomizeQuestions', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
        </div>
      </div>
    );

    const renderUserSettings = () => (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Session Timeout (minutes)</label>
            <input
              type="number"
              value={settings.sessionTimeout}
              onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
              min="15"
              max="1440"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Max Login Attempts</label>
            <input
              type="number"
              value={settings.maxLoginAttempts}
              onChange={(e) => handleSettingChange('maxLoginAttempts', parseInt(e.target.value))}
              min="3"
              max="10"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Password Min Length</label>
            <input
              type="number"
              value={settings.passwordMinLength}
              onChange={(e) => handleSettingChange('passwordMinLength', parseInt(e.target.value))}
              min="6"
              max="20"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h4 className="font-semibold text-gray-800">Require Email Verification</h4>
            <p className="text-sm text-gray-600">Users must verify email before accessing account</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.requireEmailVerification}
              onChange={(e) => handleSettingChange('requireEmailVerification', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
          </label>
        </div>
      </div>
    );

    const renderAppearanceSettings = () => (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Theme</label>
            <select
              value={settings.theme}
              onChange={(e) => handleSettingChange('theme', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Primary Color</label>
            <div className="flex items-center space-x-3">
              <input
                type="color"
                value={settings.primaryColor}
                onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                className="w-12 h-10 border border-gray-300 rounded cursor-pointer"
              />
              <input
                type="text"
                value={settings.primaryColor}
                onChange={(e) => handleSettingChange('primaryColor', e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Enable Animations</h4>
              <p className="text-sm text-gray-600">Show smooth transitions and animations</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enableAnimations}
                onChange={(e) => handleSettingChange('enableAnimations', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Compact Mode</h4>
              <p className="text-sm text-gray-600">Reduce spacing and padding</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.compactMode}
                onChange={(e) => handleSettingChange('compactMode', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
        </div>
      </div>
    );

    const renderNotificationSettings = () => (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Email Notifications</h4>
              <p className="text-sm text-gray-600">Send email notifications for important events</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">System Alerts</h4>
              <p className="text-sm text-gray-600">Show system-wide alerts and announcements</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.systemAlerts}
                onChange={(e) => handleSettingChange('systemAlerts', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-semibold text-gray-800">Maintenance Alerts</h4>
              <p className="text-sm text-gray-600">Notify users about scheduled maintenance</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceAlerts}
                onChange={(e) => handleSettingChange('maintenanceAlerts', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
            </label>
          </div>
        </div>
      </div>
    );

    const renderSecuritySettings = () => (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Session Security Level</label>
            <select
              value={settings.sessionSecurity}
              onChange={(e) => handleSettingChange('sessionSecurity', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="basic">Basic</option>
              <option value="standard">Standard</option>
              <option value="strict">Strict</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">IP Whitelist (comma-separated)</label>
            <input
              type="text"
              value={settings.ipWhitelist}
              onChange={(e) => handleSettingChange('ipWhitelist', e.target.value)}
              placeholder="192.168.1.1, 10.0.0.1"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div>
            <h4 className="font-semibold text-gray-800">Two-Factor Authentication</h4>
            <p className="text-sm text-gray-600">Require 2FA for admin accounts</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.twoFactorAuth}
              onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
          </label>
        </div>
      </div>
    );

    const renderSettingsContent = () => {
      switch (activeSettingsTab) {
        case 'system': return renderSystemSettings();
        case 'quiz': return renderQuizSettings();
        case 'users': return renderUserSettings();
        case 'appearance': return renderAppearanceSettings();
        case 'notifications': return renderNotificationSettings();
        case 'security': return renderSecuritySettings();
        default: return renderSystemSettings();
      }
    };

    return (
      <div className="space-y-6">
        {/* Settings Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-800">System Settings</h3>
            <div className="flex space-x-3">
              <button
                onClick={exportSettings}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center"
              >
                <span className="mr-2">📥</span>
                Export
              </button>
              <button
                onClick={resetSettings}
                className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center"
              >
                <span className="mr-2">🔄</span>
                Reset
              </button>
            </div>
          </div>
          
          {/* Settings Tabs */}
          <div className="flex flex-wrap gap-2 mb-6">
            {settingsTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSettingsTab(tab.id)}
                className={`flex items-center px-4 py-2 rounded-xl transition-all duration-300 ${
                  activeSettingsTab === tab.id
                    ? 'bg-gradient-to-r from-red-500 to-orange-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Settings Content */}
          {renderSettingsContent()}
        </div>

        {/* Settings Info */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
          <div className="flex items-start">
            <div className="text-3xl mr-4">💡</div>
            <div>
              <h4 className="font-semibold text-blue-800 mb-2">Settings Information</h4>
              <p className="text-blue-700 text-sm">
                All settings are automatically saved when changed. Use the Export button to backup your configuration,
                and Reset to restore default settings. Changes take effect immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };


  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'users':
        return renderUsers();
      case 'quizzes':
        return <QuizManager />;
      case 'analytics':
        return (
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Analytics Dashboard</h3>
            <p className="text-gray-600">Advanced analytics and reporting features will be implemented here.</p>
          </div>
        );
      case 'settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-300 relative overflow-hidden ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800' 
        : 'bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50'
    }`}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-96 h-96 bg-gradient-to-br from-red-200/30 to-orange-200/30 rounded-full blur-3xl animate-pulse-glow"></div>
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-purple-200/30 rounded-full blur-3xl animate-pulse-glow animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-gradient-to-br from-green-200/20 to-teal-200/20 rounded-full blur-3xl animate-pulse-glow animation-delay-4000"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${8 + Math.random() * 6}s`
            }}
          >
            <div className="w-1 h-1 bg-gradient-to-r from-red-400/40 to-orange-400/40 rounded-full"></div>
          </div>
        ))}
      </div>

      {/* Top Navigation */}
      <nav className={`relative z-20 backdrop-blur-lg shadow-2xl border-b transition-all duration-300 ${
        isDark 
          ? 'bg-gray-900/80 border-gray-700/20' 
          : 'bg-white/80 border-white/20'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex items-center animate-slide-in-right">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 via-orange-500 to-red-600 rounded-2xl flex items-center justify-center mr-4 shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-110 hover:rotate-3">
                  <span className="text-white text-2xl animate-bounce-subtle">🔐</span>
                </div>
                <div>
                  <h1 className={`text-2xl font-bold bg-gradient-to-r from-red-600 via-orange-600 to-red-700 bg-clip-text text-transparent`}>
                    Admin Dashboard
                  </h1>
                  <p className={`text-xs font-medium transition-colors duration-300 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>System Management Portal</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4 animate-slide-in-right">
              <ThemeToggle className="mr-2" />
              <div className={`flex items-center space-x-3 rounded-2xl px-4 py-2 shadow-lg transition-all duration-300 ${
                isDark 
                  ? 'bg-gradient-to-r from-gray-800 to-gray-700' 
                  : 'bg-gradient-to-r from-gray-50 to-white'
              }`}>
                <div className="w-10 h-10 bg-gradient-to-br from-red-400 via-orange-500 to-red-500 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className={`font-semibold text-sm transition-colors duration-300 ${
                    isDark ? 'text-gray-200' : 'text-gray-800'
                  }`}>Welcome back,</span>
                  <p className={`font-medium text-xs transition-colors duration-300 ${
                    isDark ? 'text-gray-300' : 'text-gray-600'
                  }`}>{user?.name}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="group bg-gradient-to-r from-red-500 via-red-600 to-orange-600 hover:from-red-600 hover:via-orange-600 hover:to-red-700 text-white px-6 py-3 rounded-2xl text-sm font-semibold transition-all duration-500 shadow-xl hover:shadow-2xl transform hover:scale-105 hover:-translate-y-1"
              >
                <span className="flex items-center">
                  <span className="mr-2 group-hover:rotate-12 transition-transform duration-300">🚪</span>
                  Logout
                </span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex relative z-10">
        {/* Enhanced Sidebar */}
        <div className={`w-72 backdrop-blur-xl shadow-2xl h-screen sticky top-0 border-r transition-all duration-300 ${
          isDark 
            ? 'bg-gray-900/70 border-gray-700/20' 
            : 'bg-white/70 border-white/20'
        }`}>
          <div className="p-8">
            <div className="mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-2xl animate-pulse-glow">
                <span className="text-white text-3xl animate-rotate">⚙️</span>
              </div>
              <h2 className={`text-center font-bold text-lg transition-colors duration-300 ${
                isDark ? 'text-gray-200' : 'text-gray-800'
              }`}>Control Panel</h2>
            </div>
            
            <nav className="space-y-3">
              {sidebarItems.map((item, index) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`group w-full flex items-center px-6 py-4 text-left rounded-2xl transition-all duration-500 transform hover:scale-105 hover:-translate-y-1 ${
                    activeTab === item.id
                      ? 'bg-gradient-to-r from-red-500 via-red-600 to-orange-600 text-white shadow-2xl animate-slide-up'
                      : isDark
                        ? 'text-gray-300 hover:bg-gradient-to-r hover:from-gray-800 hover:to-gray-700 hover:text-white shadow-lg hover:shadow-xl'
                        : 'text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-orange-50 hover:text-gray-900 shadow-lg hover:shadow-xl'
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className={`text-2xl mr-4 transition-all duration-300 ${
                    activeTab === item.id 
                      ? 'animate-bounce-subtle' 
                      : 'group-hover:scale-125 group-hover:rotate-12'
                  }`}>
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <span className="font-semibold text-sm">{item.label}</span>
                    {activeTab === item.id && (
                      <div className="w-full h-0.5 bg-white/30 rounded-full mt-1 animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent bg-size-200"></div>
                    )}
                  </div>
                  {activeTab === item.id && (
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse-glow"></div>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Enhanced Main Content */}
        <div className="flex-1 p-8">
          <div className="animate-slide-up">
            {renderContent()}
          </div>
        </div>
      </div>

      {/* Quiz Selection Modal */}
      {showQuizSelectionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`max-w-4xl w-full max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl ${
            isDark 
              ? 'bg-gray-800 border border-gray-700' 
              : 'bg-white border border-gray-200'
          }`}>
            {/* Modal Header */}
            <div className={`p-6 border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4">
                    <span className="text-white text-xl">🚀</span>
                  </div>
                  <div>
                    <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                      Start Quiz Session
                    </h2>
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Select a quiz to start a live session
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowQuizSelectionModal(false)}
                  className={`p-2 rounded-xl transition-colors duration-300 ${
                    isDark 
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {recentQuizzes.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4">📝</div>
                  <h3 className={`text-xl font-semibold mb-2 ${
                    isDark ? 'text-gray-300' : 'text-gray-600'
                  }`}>No Quizzes Available</h3>
                  <p className={`mb-6 ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>Create your first quiz to start live sessions</p>
                  <button
                    onClick={() => {
                      setShowQuizSelectionModal(false);
                      setActiveTab('quizzes');
                    }}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
                  >
                    Create Quiz
                  </button>
                </div>
              ) : (
                <>
                  <h3 className={`text-lg font-semibold mb-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>
                    Recent Quizzes ({recentQuizzes.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recentQuizzes.map((quiz) => (
                      <div
                        key={quiz.id}
                        className={`border rounded-2xl p-6 transition-all duration-300 hover:shadow-lg hover:scale-105 cursor-pointer ${
                          isDark 
                            ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <h4 className={`text-lg font-bold mb-2 ${
                              isDark ? 'text-white' : 'text-gray-800'
                            }`}>{quiz.title}</h4>
                            <p className={`text-sm mb-3 ${
                              isDark ? 'text-gray-300' : 'text-gray-600'
                            }`} style={{
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden'
                            }}>
                              {quiz.description || 'No description provided'}
                            </p>
                          </div>
                          <div className="text-2xl ml-4">📚</div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div className="text-center">
                            <div className={`text-lg font-bold ${
                              isDark ? 'text-blue-400' : 'text-blue-600'
                            }`}>{quiz.questions?.length || 0}</div>
                            <div className={`text-xs ${
                              isDark ? 'text-gray-400' : 'text-gray-500'
                            }`}>Questions</div>
                          </div>
                          <div className="text-center">
                            <div className={`text-lg font-bold ${
                              isDark ? 'text-green-400' : 'text-green-600'
                            }`}>{quiz.duration || 30}</div>
                            <div className={`text-xs ${
                              isDark ? 'text-gray-400' : 'text-gray-500'
                            }`}>Minutes</div>
                          </div>
                          <div className="text-center">
                            <div className={`text-lg font-bold ${
                              isDark ? 'text-purple-400' : 'text-purple-600'
                            }`}>
                              {new Date(quiz.createdAt).toLocaleDateString()}
                            </div>
                            <div className={`text-xs ${
                              isDark ? 'text-gray-400' : 'text-gray-500'
                            }`}>Created</div>
                          </div>
                        </div>
                        
                        <button
                          onClick={() => {
                            setShowQuizSelectionModal(false);
                            setActiveTab('quizzes');
                            localStorage.setItem('autoStartQuizSession', JSON.stringify(quiz));
                          }}
                          className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                        >
                          🚀 Generate Access Code & QR
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className={`p-6 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between">
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                  💡 Tip: You can also create new quizzes in the Quiz Management section
                </p>
                <button
                  onClick={() => setShowQuizSelectionModal(false)}
                  className={`px-6 py-2 rounded-xl transition-colors duration-300 ${
                    isDark 
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;