import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { validateQuizAccess } from '../utils/quizSharing';
import { quizStorage } from '../utils/quizStorage';
import { liveQuizStorage } from '../utils/liveQuizSession';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const QuizAccess = () => {
  const [accessCode, setAccessCode] = useState('');
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsValidating(true);

    try {
      // Check if both access code and passcode are provided
      if (accessCode.length >= 6 && passcode.length === 4) {
        // First check if it's a live session
        const liveSession = liveQuizStorage.getSessionByAccessCode(accessCode.toUpperCase());
        
        if (liveSession) {
          // Check if passcode matches
          if (liveSession.passcode === passcode) {
            // Check if session is still active
            if (liveSession.status === 'waiting' || liveSession.status === 'active') {
              // Join the live session
              navigate(`/live-session/${liveSession.id}`);
              return;
            } else {
              setError('This quiz session has ended');
              return;
            }
          } else {
            setError('Incorrect passcode for this quiz session');
            return;
          }
        }

        // If no live session found, check regular quiz access
        const validation = validateQuizAccess(accessCode.toUpperCase(), passcode);
        
        if (validation.isValid) {
          // Get the quiz data
          const quiz = quizStorage.getQuizById(validation.quizId);
          if (quiz) {
            // For regular quiz access, create a simple quiz session
            // This is a fallback for non-live quiz access
            alert(`Access granted to "${quiz.title}"!\nNote: This is a regular quiz, not a live session.`);
          } else {
            setError('Quiz not found');
          }
        } else {
          setError('Invalid access code or passcode');
        }
      } else if (accessCode.length >= 6 && passcode.length === 0) {
        setError('Please enter the 4-digit passcode');
      } else if (accessCode.length === 0 && passcode.length === 4) {
        setError('Please enter the access code');
      } else {
        setError('Please enter both access code and passcode');
      }
    } catch {
      setError('An error occurred while validating access');
    } finally {
      setIsValidating(false);
    }
  };

  const handleAccessCodeChange = (e) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    setAccessCode(value);
  };

  const handlePasscodeChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
    setPasscode(value);
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-all duration-500 ${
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

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
            <span className="text-white text-3xl">🎯</span>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            Join Quiz
          </h1>
          <p className={`${
            isDark ? 'text-gray-300' : 'text-gray-600'
          }`}>Enter your access code and passcode to start</p>
        </div>

        {/* Access Form */}
        <div className={`backdrop-blur-lg rounded-3xl shadow-2xl p-8 border transition-all duration-300 ${
          isDark 
            ? 'bg-gray-800/80 border-gray-700/30' 
            : 'bg-white/80 border-white/20'
        }`}>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Access Code */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                isDark ? 'text-gray-200' : 'text-gray-700'
              }`}>
                Access Code
              </label>
              <input
                type="text"
                value={accessCode}
                onChange={handleAccessCodeChange}
                placeholder="Enter access code"
                className={`w-full px-4 py-3 text-lg font-mono font-bold text-center border-2 rounded-xl focus:ring-4 transition-all duration-300 uppercase tracking-wider ${
                  isDark 
                    ? 'bg-blue-900/30 border-blue-700 focus:ring-blue-500/20 focus:border-blue-400 text-white placeholder-gray-400' 
                    : 'bg-blue-50 border-blue-200 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 placeholder-gray-500'
                }`}
                maxLength="8"
                required
              />
              <p className={`text-xs mt-2 text-center ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                6-8 characters for quiz access or live sessions
              </p>
            </div>

            {/* Passcode */}
            <div>
              <label className={`block text-sm font-semibold mb-3 ${
                isDark ? 'text-gray-200' : 'text-gray-700'
              }`}>
                Passcode
              </label>
              <input
                type="text"
                value={passcode}
                onChange={handlePasscodeChange}
                placeholder="Enter 4-digit code"
                className={`w-full px-4 py-3 text-lg font-mono font-bold text-center border-2 rounded-xl focus:ring-4 transition-all duration-300 tracking-wider ${
                  isDark 
                    ? 'bg-green-900/30 border-green-700 focus:ring-green-500/20 focus:border-green-400 text-white placeholder-gray-400' 
                    : 'bg-green-50 border-green-200 focus:ring-green-500/20 focus:border-green-500 text-gray-900 placeholder-gray-500'
                }`}
                maxLength="4"
                required
              />
              <p className={`text-xs mt-2 text-center ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Example: 1234
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className={`border rounded-xl p-4 ${
                isDark 
                  ? 'bg-red-900/30 border-red-700' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center">
                  <span className="text-red-500 text-xl mr-3">❌</span>
                  <div>
                    <h4 className={`font-semibold text-sm ${
                      isDark ? 'text-red-300' : 'text-red-800'
                    }`}>Access Denied</h4>
                    <p className={`text-sm ${
                      isDark ? 'text-red-400' : 'text-red-700'
                    }`}>{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isValidating || accessCode.length < 6}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 rounded-xl text-lg shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:hover:scale-100 transition-all duration-300 disabled:cursor-not-allowed"
            >
              {isValidating ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3"></div>
                  Validating...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <span className="mr-2">🚀</span>
                  Start Quiz
                </div>
              )}
            </button>
          </form>

          {/* Help Section */}
          <div className={`mt-8 pt-6 border-t ${
            isDark ? 'border-gray-600' : 'border-gray-200'
          }`}>
            <h4 className={`font-semibold mb-3 text-center ${
              isDark ? 'text-gray-200' : 'text-gray-800'
            }`}>Need Help?</h4>
            <div className={`grid grid-cols-2 gap-4 text-sm ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              <div className="text-center">
                <div className="text-2xl mb-2">📱</div>
                <p>Scan QR code from your instructor</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">💬</div>
                <p>Ask for access code and passcode</p>
              </div>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/')}
            className={`font-medium text-sm transition-colors duration-300 ${
              isDark 
                ? 'text-gray-400 hover:text-gray-200' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            ← Back to Home
          </button>
        </div>
        
        {/* Theme Toggle */}
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
};

export default QuizAccess;