import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from './ThemeToggle';

const AdminLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showCredentials, setShowCredentials] = useState(true);
  
  const { authenticateUser } = useAuth();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const createDefaultAdmin = () => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const adminExists = users.some(u => u.role === 'admin');
    
    if (!adminExists) {
      const defaultAdmin = {
        id: 1,
        name: 'Admin',
        email: 'admin@quiz.com',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString()
      };
      
      users.push(defaultAdmin);
      localStorage.setItem('users', JSON.stringify(users));
    }
  };

  React.useEffect(() => {
    createDefaultAdmin();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = await authenticateUser(formData.email, formData.password);
      
      if (user.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        setError('Access denied. Admin credentials required.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fillDefaultCredentials = () => {
    setFormData({
      email: 'admin@quiz.com',
      password: 'admin123'
    });
  };

  return (
    <div className={`min-h-screen flex items-center justify-center transition-all duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
        : 'bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50'
    }`}>
      <div className={`absolute inset-0 ${
        isDark 
          ? 'bg-gradient-to-br from-red-600/10 via-orange-600/10 to-yellow-600/10' 
          : 'bg-gradient-to-br from-red-400/10 via-orange-400/10 to-yellow-400/10'
      }`}></div>
      
      <div className="relative z-10 max-w-md w-full mx-4">
        <div className={`backdrop-blur-lg shadow-2xl rounded-3xl p-8 border transition-all duration-300 ${
          isDark 
            ? 'bg-gray-800/80 border-gray-700/30' 
            : 'bg-white/80 border-white/20'
        }`}>
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-red-500 to-orange-600 rounded-2xl mx-auto mb-4 flex items-center justify-center transform rotate-6 hover:rotate-0 transition-transform duration-300">
              <span className="text-white text-3xl">🔐</span>
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              Admin Access
            </h2>
            <p className={`mt-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>Administrative Portal</p>
          </div>

          {showCredentials && (
            <div className={`mb-6 p-4 bg-gradient-to-r border rounded-2xl ${
              isDark 
                ? 'from-blue-900/30 to-indigo-900/30 border-blue-700' 
                : 'from-blue-50 to-indigo-50 border-blue-200'
            }`}>
              <div className="flex justify-between items-start mb-2">
                <h3 className={`text-sm font-semibold flex items-center ${
                  isDark ? 'text-blue-300' : 'text-blue-800'
                }`}>
                  🗝️ Default Admin Credentials
                </h3>
                <button
                  onClick={() => setShowCredentials(false)}
                  className={`text-xs transition-colors ${
                    isDark 
                      ? 'text-blue-400 hover:text-blue-300' 
                      : 'text-blue-600 hover:text-blue-800'
                  }`}
                >
                  ✕
                </button>
              </div>
              <div className={`text-sm space-y-1 ${
                isDark ? 'text-blue-300' : 'text-blue-700'
              }`}>
                <p><span className="font-medium">Email:</span> admin@quiz.com</p>
                <p><span className="font-medium">Password:</span> admin123</p>
              </div>
              <button
                type="button"
                onClick={fillDefaultCredentials}
                className={`mt-3 w-full text-xs text-white py-1.5 px-3 rounded-lg transition-colors duration-300 ${
                  isDark 
                    ? 'bg-blue-700 hover:bg-blue-600' 
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                🚀 Auto-fill Credentials
              </button>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center">
                <span className="text-red-500 mr-2">🚫</span>
                {error}
              </div>
            )}
            
            <div className="space-y-5">
              <div className="group">
                <label htmlFor="email" className={`block text-sm font-semibold mb-2 ${
                  isDark ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Admin Email
                </label>
                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pl-11 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 ${
                      isDark 
                        ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 hover:bg-gray-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 hover:bg-white'
                    }`}
                    placeholder="Enter admin email"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">👨‍💼</span>
                  </div>
                </div>
              </div>
              
              <div className="group">
                <label htmlFor="password" className={`block text-sm font-semibold mb-2 ${
                  isDark ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Admin Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pl-11 pr-11 border rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-300 ${
                      isDark 
                        ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 hover:bg-gray-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 hover:bg-white'
                    }`}
                    placeholder="Enter admin password"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">🔑</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute inset-y-0 right-0 pr-3 flex items-center transition-colors ${
                      isDark 
                        ? 'text-gray-400 hover:text-gray-200' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <span>{showPassword ? '🙈' : '👁️'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-red-500 to-orange-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-red-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:transform-none shadow-lg"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Authenticating...
                  </span>
                ) : '🔓 Admin Access'}
              </button>
            </div>
            
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center">
                <div className={`border-t flex-grow mr-3 ${
                  isDark ? 'border-gray-600' : 'border-gray-300'
                }`}></div>
                <span className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-500'
                }`}>or</span>
                <div className={`border-t flex-grow ml-3 ${
                  isDark ? 'border-gray-600' : 'border-gray-300'
                }`}></div>
              </div>
              
              <button
                type="button"
                onClick={() => navigate('/user-login')}
                className={`block w-full font-medium py-2 px-4 rounded-xl transition-all duration-300 ${
                  isDark 
                    ? 'text-indigo-400 hover:text-indigo-300 bg-indigo-900/30 hover:bg-indigo-900/50' 
                    : 'text-indigo-600 hover:text-indigo-800 bg-indigo-100 hover:bg-indigo-200'
                }`}
              >
                👤 User Login
              </button>
              
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`text-sm transition-colors duration-300 ${
                  isDark 
                    ? 'text-gray-400 hover:text-gray-200' 
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                ← Back to Home
              </button>
            </div>
          </form>
        </div>
        
        {/* Theme Toggle */}
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;