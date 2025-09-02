import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { liveQuizStorage, locationUtils } from '../utils/liveQuizSession';
import { quizStorage } from '../utils/quizStorage';
import AntiCheatSystem from '../utils/antiCheat';

const SecureQuizTaking = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [userInfo, setUserInfo] = useState({ name: '', id: '' });
  const [stage, setStage] = useState('joining'); // joining, location_check, quiz, completed
  const [violations, setViolations] = useState([]);
  const [error, setError] = useState('');

  const antiCheatRef = useRef(null);
  const timerRef = useRef(null);

  // Initialize anti-cheat system
  useEffect(() => {
    if (stage === 'quiz' && session?.settings?.preventCheating && !antiCheatRef.current) {
      antiCheatRef.current = new AntiCheatSystem(
        sessionId,
        userInfo.id,
        handleSecurityViolation
      );
      antiCheatRef.current.initialize();
    }

    return () => {
      if (antiCheatRef.current) {
        antiCheatRef.current.disable();
        antiCheatRef.current = null;
      }
    };
  }, [stage, sessionId, userInfo.id, session]);

  // Load session data
  useEffect(() => {
    const loadSession = () => {
      const sessionData = liveQuizStorage.getSessionById(sessionId);
      if (!sessionData) {
        setError('Session not found');
        return;
      }

      if (sessionData.status === 'ended') {
        setError('This session has ended');
        return;
      }

      setSession(sessionData);

      // Load quiz data
      const quizData = quizStorage.getQuizById(sessionData.quizId);
      if (!quizData) {
        setError('Quiz not found');
        return;
      }

      setQuiz(quizData);
      setTimeRemaining(quizData.duration * 60); // Convert to seconds
    };

    if (sessionId) {
      loadSession();
    } else {
      navigate('/');
    }
  }, [sessionId, navigate]);

  // Timer countdown
  useEffect(() => {
    if (stage === 'quiz' && timeRemaining > 0 && !isSubmitted) {
      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleSubmitQuiz(true); // Auto-submit when time runs out
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [stage, timeRemaining, isSubmitted, handleSubmitQuiz]);

  // Handle security violations
  const handleSecurityViolation = (violation) => {
    setViolations(prev => [...prev, violation]);
    
    // Show warning for high severity violations
    if (violation.severity === 'high') {
      alert('⚠️ Security Warning: Suspicious activity detected. This action has been logged.');
    }
  };

  // Check location if hotspot mode is enabled
  const checkLocation = async () => {
    if (!session?.settings?.hotspotMode || !session?.adminLocation) {
      setStage('quiz');
      return;
    }
    
    try {
      const userLocation = await locationUtils.getCurrentLocation();
      const isWithinRange = locationUtils.isWithinHotspot(
        userLocation,
        session.adminLocation,
        session.hotspotRadius
      );

      if (isWithinRange) {
        setStage('quiz');
      } else {
        setError(`You must be within ${session.hotspotRadius} meters of the instructor to take this quiz.`);
      }
    } catch {
      setError('Unable to verify your location. Please enable location services and try again.');
    }
  };

  // Join session
  const handleJoinSession = async () => {
    if (!userInfo.name.trim()) {
      setError('Please enter your name');
      return;
    }

    const participantId = Date.now().toString();
    setUserInfo(prev => ({ ...prev, id: participantId }));

    try {
      const participant = {
        userId: participantId,
        name: userInfo.name,
        joinedAt: new Date().toISOString(),
        status: 'active'
      };

      liveQuizStorage.addParticipant(sessionId, participant);
      
      if (session?.settings?.hotspotMode) {
        setStage('location_check');
        await checkLocation();
      } else {
        setStage('quiz');
      }
    } catch {
      setError('Failed to join session');
    }
  };

  // Handle answer selection
  const handleAnswerSelect = (questionIndex, answerIndex) => {
    setAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  // Submit quiz
  const handleSubmitQuiz = useCallback((isAutoSubmit = false) => {
    if (!isAutoSubmit && !window.confirm('Are you sure you want to submit your quiz? This cannot be undone.')) {
      return;
    }

    // Save answers
    liveQuizStorage.saveParticipantAnswers(sessionId, userInfo.id, answers);
    
    // Update participant status
    liveQuizStorage.updateParticipant(sessionId, userInfo.id, { 
      status: 'completed',
      completedAt: new Date().toISOString()
    });

    setIsSubmitted(true);
    setStage('completed');

    // Disable anti-cheat system
    if (antiCheatRef.current) {
      antiCheatRef.current.disable();
    }
  }, [sessionId, userInfo.id, answers]);

  // Navigation functions
  const goToNextQuestion = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  // Format time display
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Calculate score
  const calculateScore = () => {
    if (!quiz) return 0;
    let correct = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    return Math.round((correct / quiz.questions.length) * 100);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">❌</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-gray-600 text-white rounded-xl font-semibold hover:bg-gray-700 transition-colors duration-300"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  if (stage === 'joining') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl">🎯</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Join Quiz Session</h2>
            <p className="text-gray-600">{quiz?.title}</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Your Name</label>
              <input
                type="text"
                value={userInfo.name}
                onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => e.key === 'Enter' && handleJoinSession()}
                autoFocus
              />
            </div>

            {session?.settings?.hotspotMode && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h4 className="font-semibold text-blue-800 mb-2">📍 Location Required</h4>
                <p className="text-sm text-blue-700">
                  This quiz requires you to be within {session.hotspotRadius} meters of your instructor.
                  Location access will be requested after joining.
                </p>
              </div>
            )}

            {session?.settings?.preventCheating && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <h4 className="font-semibold text-red-800 mb-2">🔒 Secure Mode Enabled</h4>
                <ul className="text-sm text-red-700 space-y-1">
                  <li>• Fullscreen mode will be enforced</li>
                  <li>• Copy/paste will be disabled</li>
                  <li>• Screenshots will be blocked</li>
                  <li>• Tab switching will be monitored</li>
                </ul>
              </div>
            )}

            <button
              onClick={handleJoinSession}
              disabled={!userInfo.name.trim()}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              Join Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'location_check') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">📍</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Checking Location</h2>
          <p className="text-gray-600 mb-6">Verifying you are within the required area...</p>
          
          <div className="flex justify-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'quiz' && quiz) {
    const currentQuestion = quiz.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
    const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

    return (
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Header */}
        <div className="bg-gray-800 border-b border-gray-700 p-4">
          <div className="flex items-center justify-between max-w-4xl mx-auto">
            <div>
              <h1 className="text-xl font-bold">{quiz.title}</h1>
              <p className="text-sm text-gray-400">
                Question {currentQuestionIndex + 1} of {quiz.questions.length}
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {violations.length > 0 && (
                <div className="bg-red-900 border border-red-700 px-3 py-1 rounded-lg">
                  <span className="text-red-300 text-sm">
                    ⚠️ {violations.length} warning{violations.length !== 1 ? 's' : ''}
                  </span>
                </div>
              )}
              
              <div className="bg-blue-900 border border-blue-700 px-4 py-2 rounded-lg">
                <span className="text-blue-300 font-mono text-lg">
                  ⏱️ {formatTime(timeRemaining)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-700">
          <div 
            className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        {/* Question Content */}
        <div className="max-w-4xl mx-auto p-8">
          <div className="bg-gray-800 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-semibold mb-6">{currentQuestion.question}</h2>
            
            <div className="space-y-4">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(currentQuestionIndex, index)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${
                    answers[currentQuestionIndex] === index
                      ? 'border-blue-500 bg-blue-900/50 text-blue-100'
                      : 'border-gray-600 bg-gray-700 hover:border-gray-500 hover:bg-gray-600'
                  }`}
                >
                  <div className="flex items-center">
                    <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center ${
                      answers[currentQuestionIndex] === index
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-500'
                    }`}>
                      {answers[currentQuestionIndex] === index && (
                        <span className="text-white text-sm">✓</span>
                      )}
                    </div>
                    <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                    <span>{option}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <button
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-xl font-semibold transition-colors duration-300 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>

            <div className="flex space-x-4">
              {isLastQuestion ? (
                <button
                  onClick={() => handleSubmitQuiz()}
                  className="px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-xl font-semibold transition-all duration-300"
                >
                  Submit Quiz
                </button>
              ) : (
                <button
                  onClick={goToNextQuestion}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-300"
                >
                  Next →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'completed') {
    const score = calculateScore();
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">✅</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Quiz Completed!</h2>
          
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <div className="text-4xl font-bold text-green-600 mb-2">{score}%</div>
            <p className="text-gray-600">Your Score</p>
            
            <div className="mt-4 text-sm text-gray-500">
              <p>Answered: {Object.keys(answers).length} of {quiz.questions.length} questions</p>
              {violations.length > 0 && (
                <p className="text-red-600 mt-2">Security violations: {violations.length}</p>
              )}
            </div>
          </div>

          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-300"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return null;
};

export default SecureQuizTaking;