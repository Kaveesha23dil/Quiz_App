import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { quizStorage, initializeSampleData } from '../utils/quizStorage';
import ThemeToggle from '../components/ThemeToggle';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  
  // State management
  const [activeTab, setActiveTab] = useState('overview');
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  const [userAttempts, setUserAttempts] = useState([]);
  const [recentAttempts, setRecentAttempts] = useState([]);
  const [userStats, setUserStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    bestScore: 0,
    quizzesCompleted: 0
  });
  const [userProfile, setUserProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    joinDate: user?.joinDate || new Date().toISOString(),
    preferences: {
      notifications: true,
      theme: isDark ? 'dark' : 'light',
      language: 'English'
    }
  });

  // Navigation items
  const navigationItems = [
    { id: 'overview', icon: '🏠', label: 'Overview' },
    { id: 'join', icon: '🎯', label: 'Join Quiz' },
    { id: 'history', icon: '📊', label: 'My History' },
    { id: 'profile', icon: '👤', label: 'Profile' }
  ];

  // Load data on component mount
  useEffect(() => {
    initializeSampleData();
    loadUserData();
  }, [user]);

  const loadUserData = () => {
    // Load available quizzes
    const quizzes = quizStorage.getQuizzes();
    setAvailableQuizzes(quizzes);

    // Load user attempts
    const attempts = quizStorage.getUserAttempts(user?.id || user?.email);
    setUserAttempts(attempts);

    // Get recent attempts (last 5)
    const sortedAttempts = attempts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    setRecentAttempts(sortedAttempts.slice(0, 5));

    // Calculate user stats
    if (attempts.length > 0) {
      const totalScore = attempts.reduce((sum, attempt) => sum + attempt.score, 0);
      const avgScore = Math.round(totalScore / attempts.length);
      const bestScore = Math.max(...attempts.map(a => a.score));
      
      setUserStats({
        totalAttempts: attempts.length,
        averageScore: avgScore,
        bestScore: bestScore,
        quizzesCompleted: new Set(attempts.map(a => a.quizId)).size
      });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/user-login');
  };

  const handleJoinQuiz = () => {
    navigate('/quiz');
  };

  // Format date for display
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format time duration
  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  // Overview Section
  const renderOverview = () => (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className={`backdrop-blur-lg rounded-3xl shadow-2xl p-8 border transition-all duration-300 ${
        isDark 
          ? 'bg-gray-800/80 border-gray-700/30' 
          : 'bg-white/80 border-white/20'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className={`text-3xl font-bold mb-2 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`}>
              Welcome back, {user?.name}! 👋
            </h1>
            <p className={`text-lg ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Ready to continue your learning journey?
            </p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={handleJoinQuiz}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              🎯 Join Quiz
            </button>
            <button
              onClick={() => setActiveTab('join')}
              className={`px-6 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg ${
                isDark 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
              }`}
            >
              📱 Scan QR
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Attempts */}
        <div className="group relative bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-3xl p-6 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl opacity-70">🎯</div>
              <div className="text-right">
                <p className="text-blue-100 text-sm font-semibold">Total Attempts</p>
                <p className="text-3xl font-bold">{userStats.totalAttempts}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Average Score */}
        <div className="group relative bg-gradient-to-br from-green-500 via-emerald-600 to-green-600 rounded-3xl p-6 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl opacity-70">📊</div>
              <div className="text-right">
                <p className="text-green-100 text-sm font-semibold">Average Score</p>
                <p className="text-3xl font-bold">{userStats.averageScore}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Best Score */}
        <div className="group relative bg-gradient-to-br from-purple-500 via-violet-600 to-purple-600 rounded-3xl p-6 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl opacity-70">🏆</div>
              <div className="text-right">
                <p className="text-purple-100 text-sm font-semibold">Best Score</p>
                <p className="text-3xl font-bold">{userStats.bestScore}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quizzes Completed */}
        <div className="group relative bg-gradient-to-br from-orange-500 via-red-500 to-orange-600 rounded-3xl p-6 text-white shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-500 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl opacity-70">✅</div>
              <div className="text-right">
                <p className="text-orange-100 text-sm font-semibold">Completed</p>
                <p className="text-3xl font-bold">{userStats.quizzesCompleted}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className={`backdrop-blur-lg rounded-3xl shadow-2xl p-8 border transition-all duration-300 ${
        isDark 
          ? 'bg-gray-800/80 border-gray-700/30' 
          : 'bg-white/80 border-white/20'
      }`}>
        <h2 className={`text-2xl font-bold mb-6 ${
          isDark ? 'text-white' : 'text-gray-900'
        }`}>Recent Activity</h2>
        
        {recentAttempts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h3 className={`text-xl font-semibold mb-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>No quiz attempts yet</h3>
            <p className={`mb-6 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>Join a quiz with an access code to see your progress here</p>
            <button
              onClick={handleJoinQuiz}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
            >
              Join Your First Quiz
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {recentAttempts.map((attempt, index) => (
              <div key={attempt.id || index} className={`p-4 rounded-xl border transition-all duration-300 hover:shadow-lg ${
                isDark 
                  ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-xl ${
                      attempt.score >= 80 
                        ? 'bg-green-500 text-white' 
                        : attempt.score >= 60 
                        ? 'bg-yellow-500 text-white' 
                        : 'bg-red-500 text-white'
                    }`}>
                      {attempt.score >= 80 ? '🏆' : attempt.score >= 60 ? '👍' : '📝'}
                    </div>
                    <div>
                      <h4 className={`font-semibold ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>{attempt.quizTitle}</h4>
                      <p className={`text-sm ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {formatDate(attempt.timestamp)} • Score: {attempt.score}%
                      </p>
                    </div>
                  </div>
                  <div className={`text-2xl font-bold ${
                    attempt.score >= 80 
                      ? 'text-green-500' 
                      : attempt.score >= 60 
                      ? 'text-yellow-500' 
                      : 'text-red-500'
                  }`}>
                    {attempt.score}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Join Quiz Section
  const renderJoinQuiz = () => (
    <div className="space-y-6">
      <div className={`backdrop-blur-lg rounded-3xl shadow-2xl p-8 border transition-all duration-300 ${
        isDark 
          ? 'bg-gray-800/80 border-gray-700/30' 
          : 'bg-white/80 border-white/20'
      }`}>
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <span className="text-white text-3xl">🎯</span>
          </div>
          <h2 className={`text-3xl font-bold mb-2 ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>Join a Quiz</h2>
          <p className={`text-lg ${
            isDark ? 'text-gray-300' : 'text-gray-600'
          }`}>Enter an access code or scan a QR code to join a quiz</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Enter Access Code */}
          <div className={`p-8 rounded-2xl border transition-all duration-300 hover:shadow-lg ${
            isDark 
              ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
              : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
          }`}>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🔢</span>
              </div>
              <h3 className={`text-xl font-bold mb-2 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>Access Code</h3>
              <p className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>Enter the quiz access code provided by your instructor</p>
            </div>
            
            <div className="space-y-4">
              <div className={`p-6 rounded-xl border-2 border-dashed ${
                isDark 
                  ? 'border-gray-500 bg-gray-800' 
                  : 'border-gray-300 bg-white'
              }`}>
                <div className="text-center">
                  <div className={`text-4xl font-mono font-bold ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`}>ABC123</div>
                  <p className={`text-xs mt-2 ${
                    isDark ? 'text-gray-500' : 'text-gray-400'
                  }`}>Example code format</p>
                </div>
              </div>
              
              <button
                onClick={handleJoinQuiz}
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-xl text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Enter Access Code
              </button>
            </div>
          </div>

          {/* Scan QR Code */}
          <div className={`p-8 rounded-2xl border transition-all duration-300 hover:shadow-lg ${
            isDark 
              ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
              : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
          }`}>
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">📱</span>
              </div>
              <h3 className={`text-xl font-bold mb-2 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>QR Code</h3>
              <p className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>Scan the QR code displayed by your instructor</p>
            </div>
            
            <div className="space-y-4">
              <div className={`p-6 rounded-xl border-2 border-dashed ${
                isDark 
                  ? 'border-gray-500 bg-gray-800' 
                  : 'border-gray-300 bg-white'
              }`}>
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto bg-gray-200 rounded-lg flex items-center justify-center mb-2">
                    <span className="text-3xl">📷</span>
                  </div>
                  <p className={`text-xs ${
                    isDark ? 'text-gray-500' : 'text-gray-400'
                  }`}>QR code scanner</p>
                </div>
              </div>
              
              <button
                onClick={handleJoinQuiz}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-6 rounded-xl text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Scan QR Code
              </button>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className={`mt-8 p-6 rounded-2xl ${
          isDark ? 'bg-blue-900/30 border border-blue-700' : 'bg-blue-50 border border-blue-200'
        }`}>
          <h4 className={`font-semibold mb-3 ${
            isDark ? 'text-blue-300' : 'text-blue-800'
          }`}>💡 How to Join:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h5 className={`font-medium mb-2 ${
                isDark ? 'text-blue-200' : 'text-blue-700'
              }`}>Using Access Code:</h5>
              <ul className={`space-y-1 ${
                isDark ? 'text-blue-300' : 'text-blue-600'
              }`}>
                <li>• Get the access code from your instructor</li>
                <li>• Click "Enter Access Code" button</li>
                <li>• Type the code and join the quiz</li>
              </ul>
            </div>
            <div>
              <h5 className={`font-medium mb-2 ${
                isDark ? 'text-blue-200' : 'text-blue-700'
              }`}>Using QR Code:</h5>
              <ul className={`space-y-1 ${
                isDark ? 'text-blue-300' : 'text-blue-600'
              }`}>
                <li>• Look for the QR code on the screen</li>
                <li>• Click "Scan QR Code" button</li>
                <li>• Point your camera at the QR code</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Quiz History Section
  const renderHistory = () => (
    <div className="space-y-6">
      <div className={`backdrop-blur-lg rounded-3xl shadow-2xl p-8 border transition-all duration-300 ${
        isDark 
          ? 'bg-gray-800/80 border-gray-700/30' 
          : 'bg-white/80 border-white/20'
      }`}>
        <h2 className={`text-2xl font-bold mb-6 ${
          isDark ? 'text-white' : 'text-gray-900'
        }`}>Quiz History</h2>

        {userAttempts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <h3 className={`text-xl font-semibold mb-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>No quiz history yet</h3>
            <p className={`mb-6 ${
              isDark ? 'text-gray-400' : 'text-gray-500'
            }`}>Your completed quizzes will appear here</p>
            <button
              onClick={handleJoinQuiz}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
            >
              Join Your First Quiz
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {userAttempts.map((attempt, index) => (
              <div key={attempt.id || index} className={`p-6 rounded-xl border transition-all duration-300 hover:shadow-lg ${
                isDark 
                  ? 'bg-gray-700/50 border-gray-600 hover:bg-gray-700' 
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${
                      attempt.score >= 80 
                        ? 'bg-green-500 text-white' 
                        : attempt.score >= 60 
                        ? 'bg-yellow-500 text-white' 
                        : 'bg-red-500 text-white'
                    }`}>
                      <div className="text-xl">
                        {attempt.score >= 80 ? '🏆' : attempt.score >= 60 ? '👍' : '📝'}
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-lg font-semibold ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>{attempt.quizTitle}</h4>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className={`text-sm ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          📅 {formatDate(attempt.timestamp)}
                        </span>
                        <span className={`text-sm ${
                          isDark ? 'text-gray-400' : 'text-gray-500'
                        }`}>
                          ⏱️ {Math.floor(attempt.timeTaken / 60)}:{(attempt.timeTaken % 60).toString().padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-3xl font-bold ${
                      attempt.score >= 80 
                        ? 'text-green-500' 
                        : attempt.score >= 60 
                        ? 'text-yellow-500' 
                        : 'text-red-500'
                    }`}>
                      {attempt.score}%
                    </div>
                    <div className={`text-sm ${
                      attempt.score >= 80 
                        ? 'text-green-600' 
                        : attempt.score >= 60 
                        ? 'text-yellow-600' 
                        : 'text-red-600'
                    }`}>
                      {attempt.score >= 80 ? 'Excellent' : attempt.score >= 60 ? 'Good' : 'Needs Improvement'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  // Profile Section
  const renderProfile = () => (
    <div className="space-y-6">
      <div className={`backdrop-blur-lg rounded-3xl shadow-2xl p-8 border transition-all duration-300 ${
        isDark 
          ? 'bg-gray-800/80 border-gray-700/30' 
          : 'bg-white/80 border-white/20'
      }`}>
        <h2 className={`text-2xl font-bold mb-6 ${
          isDark ? 'text-white' : 'text-gray-900'
        }`}>User Profile</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-white">
                  {userProfile.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <h3 className={`text-xl font-bold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>{userProfile.name}</h3>
              <p className={`${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>{userProfile.email}</p>
              <p className={`text-sm mt-2 ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Member since {formatDate(userProfile.joinDate)}
              </p>
            </div>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information */}
              <div className={`p-6 rounded-xl border ${
                isDark 
                  ? 'bg-gray-700/50 border-gray-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <h4 className={`font-semibold mb-4 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>Personal Information</h4>
                <div className="space-y-3">
                  <div>
                    <label className={`text-sm font-medium ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Full Name</label>
                    <p className={`font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>{userProfile.name}</p>
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Email Address</label>
                    <p className={`font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>{userProfile.email}</p>
                  </div>
                </div>
              </div>

              {/* Preferences */}
              <div className={`p-6 rounded-xl border ${
                isDark 
                  ? 'bg-gray-700/50 border-gray-600' 
                  : 'bg-gray-50 border-gray-200'
              }`}>
                <h4 className={`font-semibold mb-4 ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>Preferences</h4>
                <div className="space-y-3">
                  <div>
                    <label className={`text-sm font-medium ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Theme</label>
                    <p className={`font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>{isDark ? 'Dark Mode' : 'Light Mode'}</p>
                  </div>
                  <div>
                    <label className={`text-sm font-medium ${
                      isDark ? 'text-gray-300' : 'text-gray-600'
                    }`}>Language</label>
                    <p className={`font-semibold ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}>{userProfile.preferences.language}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Achievement Stats */}
            <div className={`p-6 rounded-xl border mt-6 ${
              isDark 
                ? 'bg-gray-700/50 border-gray-600' 
                : 'bg-gray-50 border-gray-200'
            }`}>
              <h4 className={`font-semibold mb-4 ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>Quiz Statistics</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-500">{userStats.totalAttempts}</div>
                  <div className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>Total Attempts</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500">{userStats.averageScore}%</div>
                  <div className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>Average Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-500">{userStats.bestScore}%</div>
                  <div className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>Best Score</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-500">{userStats.quizzesCompleted}</div>
                  <div className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  }`}>Quizzes Done</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'join':
        return renderJoinQuiz();
      case 'history':
        return renderHistory();
      case 'profile':
        return renderProfile();
      default:
        return renderOverview();
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className={`absolute -top-10 -right-10 w-72 h-72 bg-gradient-to-br rounded-full blur-3xl animate-pulse ${
          isDark 
            ? 'from-blue-600/20 to-purple-600/20' 
            : 'from-blue-200/30 to-purple-200/30'
        }`}></div>
        <div className={`absolute -bottom-10 -left-10 w-80 h-80 bg-gradient-to-br rounded-full blur-3xl animate-pulse ${
          isDark 
            ? 'from-indigo-600/20 to-pink-600/20' 
            : 'from-indigo-200/30 to-pink-200/30'
        }`} style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <nav className={`backdrop-blur-lg border-b transition-all duration-300 ${
          isDark 
            ? 'bg-gray-800/80 border-gray-700/30' 
            : 'bg-white/80 border-white/20'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mr-3">
                  <span className="text-white text-lg">🎯</span>
                </div>
                <h1 className={`text-xl font-bold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>Quiz Master</h1>
              </div>
              <div className="flex items-center space-x-4">
                <ThemeToggle />
                <span className={`hidden sm:block ${
                  isDark ? 'text-gray-300' : 'text-gray-700'
                }`}>Welcome, {user?.name}</span>
                <button
                  onClick={handleLogout}
                  className={`px-4 py-2 rounded-lg font-semibold transition-colors duration-300 ${
                    isDark 
                      ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
                  }`}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <div className={`backdrop-blur-lg rounded-2xl p-2 border transition-all duration-300 ${
            isDark 
              ? 'bg-gray-800/80 border-gray-700/30' 
              : 'bg-white/80 border-white/20'
          }`}>
            <nav className="flex space-x-2">
              {navigationItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex-1 flex items-center justify-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-300 ${
                    activeTab === item.id
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : isDark
                      ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                  }`}
                >
                  <span className="mr-2">{item.icon}</span>
                  <span className="hidden sm:block">{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-slide-up">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;