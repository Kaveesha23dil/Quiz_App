import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isUser } = useAuth();
  const { isDark } = useTheme();
  const [currentFeature, setCurrentFeature] = useState(0);

  const features = [
    {
      icon: '🧠',
      title: 'Smart Learning',
      description: 'AI-powered quizzes that adapt to your learning pace',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: '⚡',
      title: 'Instant Results',
      description: 'Get immediate feedback on your performance',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: '📊',
      title: 'Progress Tracking',
      description: 'Monitor your learning journey with detailed analytics',
      color: 'from-green-500 to-blue-500'
    },
    {
      icon: '🏆',
      title: 'Achievement System',
      description: 'Unlock badges and compete with other learners',
      color: 'from-indigo-500 to-purple-500'
    }
  ];

  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) {
        navigate('/admin-dashboard');
      } else if (isUser) {
        navigate('/user-dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, isUser, navigate]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <div className={`min-h-screen relative overflow-hidden transition-all duration-500 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
        : 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900'
    }`}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-4 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          >
            <div className="w-2 h-2 bg-white rounded-full opacity-30"></div>
          </div>
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 py-16">
        {/* Header Section */}
        <div className="text-center mb-20">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-32 h-32 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mb-6 transform hover:scale-110 transition-transform duration-300">
              <span className="text-6xl">🎯</span>
            </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-bold bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent mb-6 leading-tight">
            Quiz Master
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-4 max-w-3xl mx-auto">
            Unlock your potential with our interactive learning platform
          </p>
          
          <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto">
            Join thousands of learners worldwide and master new skills through engaging quizzes and challenges
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-12">
            <button
              onClick={() => navigate('/quiz')}
              className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-10 rounded-2xl text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-blue-500/25"
            >
              <span className="flex items-center">
                🎯 Join Quiz
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </span>
            </button>
            
            <button
              onClick={() => navigate('/user-register')}
              className="group bg-white/10 backdrop-blur-sm border border-white/20 text-white font-bold py-4 px-10 rounded-2xl text-lg transition-all duration-300 transform hover:scale-105 hover:bg-white/20"
            >
              <span className="flex items-center">
                🚀 Sign Up
              </span>
            </button>
          </div>

          {/* Join Quiz Section */}
          <div className="mb-16">
            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-lg border border-blue-500/30 rounded-3xl p-8 max-w-2xl mx-auto">
              <h3 className="text-3xl font-bold text-white mb-4 text-center">
                Join a Quiz
              </h3>
              <p className="text-blue-100 text-center mb-8 text-lg">
                Enter an access code or scan a QR code to start your quiz
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="text-center p-4 bg-white/10 rounded-2xl">
                  <div className="text-4xl mb-2">🔢</div>
                  <div className="text-white font-semibold">Access Code</div>
                  <div className="text-blue-200 text-sm">Enter 6-8 digit code</div>
                </div>
                <div className="text-center p-4 bg-white/10 rounded-2xl">
                  <div className="text-4xl mb-2">📱</div>
                  <div className="text-white font-semibold">QR Code</div>
                  <div className="text-blue-200 text-sm">Scan with camera</div>
                </div>
              </div>
              
              <button
                onClick={() => navigate('/quiz')}
                className="group w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-4 px-8 rounded-2xl text-xl transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-blue-500/25"
              >
                <span className="flex items-center justify-center">
                  🎯 Join Quiz Now
                  <svg className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </span>
              </button>
            </div>
          </div>

          {/* Admin Access Button */}
          <div className="mb-16">
            <button
              onClick={() => navigate('/admin-login')}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 text-red-300 font-medium rounded-xl hover:from-red-500/30 hover:to-orange-500/30 transition-all duration-300"
            >
              🔐 Administrator Access
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-20">
          <h2 className="text-4xl font-bold text-center text-white mb-16">
            Why Choose Quiz Master?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`group relative bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-all duration-500 transform hover:scale-105 ${
                  currentFeature === index ? 'ring-2 ring-purple-500 bg-white/10' : ''
                }`}
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center text-2xl mb-6 transform group-hover:rotate-12 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-4">{feature.title}</h3>
                <p className="text-gray-300 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-12 mb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                10K+
              </div>
              <p className="text-gray-300 text-lg">Active Learners</p>
            </div>
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent mb-2">
                500+
              </div>
              <p className="text-gray-300 text-lg">Quiz Topics</p>
            </div>
            <div className="group">
              <div className="text-5xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-2">
                1M+
              </div>
              <p className="text-gray-300 text-lg">Questions Answered</p>
            </div>
          </div>
        </div>

        {/* Call to Action Footer */}
        <div className="text-center bg-gradient-to-r from-purple-500/10 to-pink-500/10 backdrop-blur-lg border border-purple-500/20 rounded-3xl p-12">
          <h3 className="text-3xl font-bold text-white mb-4">
            Ready to Start Your Learning Journey?
          </h3>
          <p className="text-gray-300 text-lg mb-8 max-w-2xl mx-auto">
            Join our community today and discover the power of interactive learning
          </p>
          <button
            onClick={() => navigate('/user-register')}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-4 px-12 rounded-2xl text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
          >
            Get Started Now 🎉
          </button>
        </div>
      </div>

    </div>
  );
};

export default Home;