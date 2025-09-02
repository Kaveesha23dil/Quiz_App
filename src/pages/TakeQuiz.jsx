import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { quizStorage } from '../utils/quizStorage';

const TakeQuiz = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { isDark } = useTheme();

  const [quizSession, setQuizSession] = useState(null);
  const [quiz, setQuiz] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const timerRef = useRef(null);

  // Load quiz session data
  useEffect(() => {
    const loadQuizSession = () => {
      const sessions = JSON.parse(localStorage.getItem('quizSessions') || '[]');
      const session = sessions.find(s => s.id === sessionId);
      
      if (!session) {
        setError('Quiz session not found');
        return;
      }

      if (session.status === 'completed') {
        setError('This quiz session has already been completed');
        return;
      }

      setQuizSession(session);

      // Load quiz data
      const quizData = quizStorage.getQuizById(session.quizId);
      if (!quizData) {
        setError('Quiz not found');
        return;
      }

      setQuiz(quizData);
      setTimeRemaining(quizData.duration * 60); // Convert to seconds
      setAnswers(session.answers || {});
    };

    if (sessionId) {
      loadQuizSession();
    } else {
      navigate('/start-quiz');
    }
  }, [sessionId, navigate]);

  // Submit quiz
  const handleSubmitQuiz = useCallback((isAutoSubmit = false) => {
    if (!isAutoSubmit && !window.confirm('Are you sure you want to submit your quiz? This cannot be undone.')) {
      return;
    }

    // Calculate score
    let correct = 0;
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    const score = Math.round((correct / quiz.questions.length) * 100);

    // Save quiz attempt
    const attempt = {
      quizId: quiz.id,
      quizTitle: quiz.title,
      userName: quizSession.userName,
      userId: quizSession.id,
      answers: answers,
      score: score,
      completedAt: new Date().toISOString(),
      timeTaken: (quiz.duration * 60) - timeRemaining
    };

    quizStorage.saveQuizAttempt(attempt);

    // Update session status
    const sessions = JSON.parse(localStorage.getItem('quizSessions') || '[]');
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    if (sessionIndex >= 0) {
      sessions[sessionIndex].status = 'completed';
      sessions[sessionIndex].score = score;
      sessions[sessionIndex].completedAt = new Date().toISOString();
      localStorage.setItem('quizSessions', JSON.stringify(sessions));
    }

    setIsSubmitted(true);

    // Clear timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
  }, [quiz, answers, quizSession, sessionId, timeRemaining]);

  // Timer countdown
  useEffect(() => {
    if (quiz && timeRemaining > 0 && !isSubmitted) {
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
  }, [quiz, timeRemaining, isSubmitted, handleSubmitQuiz]);

  // Handle answer selection
  const handleAnswerSelect = (questionIndex, answerIndex) => {
    const newAnswers = {
      ...answers,
      [questionIndex]: answerIndex
    };
    setAnswers(newAnswers);

    // Save answers to session
    const sessions = JSON.parse(localStorage.getItem('quizSessions') || '[]');
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    if (sessionIndex >= 0) {
      sessions[sessionIndex].answers = newAnswers;
      localStorage.setItem('quizSessions', JSON.stringify(sessions));
    }
  };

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

  // Jump to specific question
  const goToQuestion = (index) => {
    setCurrentQuestionIndex(index);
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
      <div className={`min-h-screen flex items-center justify-center p-4 transition-all duration-500 ${
        isDark 
          ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
          : 'bg-gradient-to-br from-red-50 via-pink-50 to-red-100'
      }`}>
        <div className={`rounded-3xl shadow-2xl p-8 max-w-md w-full text-center ${
          isDark ? 'bg-gray-800/80' : 'bg-white/80'
        }`}>
          <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-2xl">❌</span>
          </div>
          <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Error
          </h2>
          <p className={`mb-6 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{error}</p>
          <button
            onClick={() => navigate('/start-quiz')}
            className="px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-300"
          >
            Start New Quiz
          </button>
        </div>
      </div>
    );
  }

  if (!quiz || !quizSession) {
    return (
      <div className={`min-h-screen flex items-center justify-center transition-all duration-500 ${
        isDark 
          ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
          : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }`}>
        <div className="flex items-center space-x-3">
          <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          <span className={`text-lg font-medium ${isDark ? 'text-white' : 'text-gray-700'}`}>
            Loading quiz...
          </span>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    const score = calculateScore();
    
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 transition-all duration-500 ${
        isDark 
          ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-black' 
          : 'bg-gradient-to-br from-green-50 via-blue-50 to-purple-50'
      }`}>
        <div className={`rounded-3xl shadow-2xl p-8 max-w-lg w-full text-center ${
          isDark ? 'bg-gray-800/80' : 'bg-white/80'
        }`}>
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-white text-3xl">🎉</span>
          </div>
          <h2 className={`text-3xl font-bold mb-4 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Quiz Completed!
          </h2>
          
          <div className={`rounded-2xl p-6 mb-6 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
            <div className="text-5xl font-bold text-green-600 mb-2">{score}%</div>
            <p className={`text-lg font-semibold mb-4 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
              Your Score
            </p>
            
            <div className={`grid grid-cols-2 gap-4 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              <div>
                <div className="font-semibold">Questions Answered</div>
                <div>{Object.keys(answers).length} of {quiz.questions.length}</div>
              </div>
              <div>
                <div className="font-semibold">Time Taken</div>
                <div>{formatTime((quiz.duration * 60) - timeRemaining)}</div>
              </div>
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={() => navigate('/start-quiz')}
              className={`flex-1 py-3 px-6 rounded-xl font-semibold transition-colors duration-300 ${
                isDark 
                  ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Take Another Quiz
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors duration-300"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;
  const answeredQuestions = Object.keys(answers).length;

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Header */}
      <div className={`border-b p-4 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div>
            <h1 className="text-xl font-bold">{quiz.title}</h1>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Question {currentQuestionIndex + 1} of {quiz.questions.length} • {quizSession.userName}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className={`px-4 py-2 rounded-lg border ${
              isDark ? 'bg-blue-900/30 border-blue-700' : 'bg-blue-50 border-blue-200'
            }`}>
              <span className={`font-mono text-lg ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
                ⏱️ {formatTime(timeRemaining)}
              </span>
            </div>
            
            <div className={`px-4 py-2 rounded-lg border ${
              isDark ? 'bg-green-900/30 border-green-700' : 'bg-green-50 border-green-200'
            }`}>
              <span className={`font-semibold ${isDark ? 'text-green-300' : 'text-green-700'}`}>
                {answeredQuestions}/{quiz.questions.length} answered
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className={isDark ? 'bg-gray-700' : 'bg-gray-200'}>
        <div 
          className="h-2 bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigation */}
          <div className="lg:col-span-1">
            <div className={`rounded-2xl p-6 sticky top-6 ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}>
              <h3 className={`font-semibold mb-4 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                Question Navigation
              </h3>
              
              <div className="grid grid-cols-5 gap-2">
                {quiz.questions.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToQuestion(index)}
                    className={`w-10 h-10 rounded-lg font-semibold transition-all duration-300 ${
                      index === currentQuestionIndex
                        ? 'bg-blue-600 text-white'
                        : answers[index] !== undefined
                        ? isDark 
                          ? 'bg-green-700 text-green-100 hover:bg-green-600'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                        : isDark
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-300">
                <button
                  onClick={() => handleSubmitQuiz()}
                  className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-semibold py-3 rounded-xl transition-all duration-300"
                >
                  Submit Quiz
                </button>
              </div>
            </div>
          </div>

          {/* Question Content */}
          <div className="lg:col-span-3">
            <div className={`rounded-2xl p-8 mb-6 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-semibold">Question {currentQuestionIndex + 1}</h2>
                {answers[currentQuestionIndex] !== undefined && (
                  <span className="bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    ✓ Answered
                  </span>
                )}
              </div>
              
              <p className="text-lg mb-8 leading-relaxed">{currentQuestion.question}</p>
              
              <div className="space-y-4">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(currentQuestionIndex, index)}
                    className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-300 ${
                      answers[currentQuestionIndex] === index
                        ? 'border-blue-500 bg-blue-500/10 text-blue-600'
                        : isDark
                        ? 'border-gray-600 bg-gray-700/50 hover:border-gray-500 hover:bg-gray-700'
                        : 'border-gray-200 bg-gray-50 hover:border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center">
                      <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center ${
                        answers[currentQuestionIndex] === index
                          ? 'border-blue-500 bg-blue-500'
                          : isDark ? 'border-gray-500' : 'border-gray-400'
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
                className={`px-6 py-3 rounded-xl font-semibold transition-colors duration-300 ${
                  currentQuestionIndex === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : isDark
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                ← Previous
              </button>

              <div className="flex space-x-4">
                <button
                  onClick={goToNextQuestion}
                  disabled={isLastQuestion}
                  className={`px-6 py-3 rounded-xl font-semibold transition-colors duration-300 ${
                    isLastQuestion
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  {isLastQuestion ? 'Last Question' : 'Next →'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeQuiz;