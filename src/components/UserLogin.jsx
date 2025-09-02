import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from './ThemeToggle';

const UserLogin = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { authenticateUser } = useAuth();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = await authenticateUser(formData.email, formData.password);
      
      if (user.role === 'user') {
        navigate('/user-dashboard');
      } else {
        setError('Please use the admin login for admin accounts');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center transition-all duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      <div className={`absolute inset-0 ${
        isDark 
          ? 'bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-pink-600/10' 
          : 'bg-gradient-to-br from-blue-400/10 via-purple-400/10 to-pink-400/10'
      }`}></div>
      
      <div className="relative z-10 max-w-md w-full mx-4">
        <div className={`backdrop-blur-lg shadow-2xl rounded-3xl p-8 border transition-all duration-300 ${
          isDark 
            ? 'bg-gray-800/80 border-gray-700/30' 
            : 'bg-white/80 border-white/20'
        }`}>
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center transform rotate-3 hover:rotate-0 transition-transform duration-300">
              <span className="text-white text-3xl">👤</span>
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Welcome Back
            </h2>
            <p className={`mt-2 ${
              isDark ? 'text-gray-300' : 'text-gray-600'
            }`}>Sign in to your account</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center">
                <span className="text-red-500 mr-2">⚠️</span>
                {error}
              </div>
            )}
            
            <div className="space-y-5">
              <div className="group">
                <label htmlFor="email" className={`block text-sm font-semibold mb-2 ${
                  isDark ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Email Address
                </label>
                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pl-11 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 ${
                      isDark 
                        ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 hover:bg-gray-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 hover:bg-white'
                    }`}
                    placeholder="Enter your email"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">✉️</span>
                  </div>
                </div>
              </div>
              
              <div className="group">
                <label htmlFor="password" className={`block text-sm font-semibold mb-2 ${
                  isDark ? 'text-gray-200' : 'text-gray-700'
                }`}>
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 pl-11 pr-11 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-300 ${
                      isDark 
                        ? 'bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 hover:bg-gray-700' 
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 hover:bg-white'
                    }`}
                    placeholder="Enter your password"
                  />
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">🔒</span>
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
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 px-4 rounded-xl font-semibold hover:from-indigo-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:transform-none shadow-lg"
              >
                {isLoading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Signing In...
                  </span>
                ) : 'Sign In'}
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
                onClick={() => navigate('/user-register')}
                className="text-indigo-600 hover:text-indigo-500 font-medium transition-colors duration-300"
              >
                Don't have an account? <span className="underline">Register here</span>
              </button>
              
              <button
                type="button"
                onClick={() => navigate('/admin-login')}
                className={`block w-full font-medium py-2 px-4 rounded-xl transition-all duration-300 ${
                  isDark 
                    ? 'text-gray-300 hover:text-white bg-gray-700/50 hover:bg-gray-700' 
                    : 'text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200'
                }`}
              >
                🔐 Admin Access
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

export default UserLogin;