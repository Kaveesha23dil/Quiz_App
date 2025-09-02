import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const ThemeToggle = ({ className = "", size = "md" }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  const sizeClasses = {
    sm: "w-12 h-6",
    md: "w-14 h-7",
    lg: "w-16 h-8"
  };

  const toggleSize = sizeClasses[size] || sizeClasses.md;

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <span className={`text-sm font-medium transition-colors duration-300 ${
        isDark ? 'text-gray-300' : 'text-gray-700'
      }`}>
        ☀️
      </span>
      
      <button
        onClick={toggleTheme}
        className={`${toggleSize} relative rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          isDark 
            ? 'bg-blue-600 focus:ring-offset-gray-800' 
            : 'bg-gray-300 focus:ring-offset-white'
        }`}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <div
          className={`absolute top-0.5 left-0.5 w-5 h-5 md:w-6 md:h-6 bg-white rounded-full shadow-lg transition-transform duration-300 flex items-center justify-center ${
            isDark ? 'transform translate-x-7 md:translate-x-7' : ''
          }`}
        >
          <span className="text-xs">
            {isDark ? '🌙' : '☀️'}
          </span>
        </div>
      </button>
      
      <span className={`text-sm font-medium transition-colors duration-300 ${
        isDark ? 'text-gray-300' : 'text-gray-700'
      }`}>
        🌙
      </span>
    </div>
  );
};

export default ThemeToggle;