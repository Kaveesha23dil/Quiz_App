import React, { useState, useEffect } from 'react';
import QuizCreation from './QuizCreation';
import QuizSharingModal from './QuizSharingModal';
import LiveSessionManager from './LiveSessionManager';

const QuizManager = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSharingModal, setShowSharingModal] = useState(false);
  const [showLiveSessionModal, setShowLiveSessionModal] = useState(false);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list', 'view'

  useEffect(() => {
    // Load quizzes from localStorage
    const savedQuizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    setQuizzes(savedQuizzes);
  }, []);

  const saveQuizzes = (updatedQuizzes) => {
    localStorage.setItem('quizzes', JSON.stringify(updatedQuizzes));
    setQuizzes(updatedQuizzes);
  };

  const handleCreateQuiz = (newQuiz) => {
    const updatedQuizzes = [...quizzes, newQuiz];
    saveQuizzes(updatedQuizzes);
    setShowCreateModal(false);
  };

  const handleDeleteQuiz = (quizId) => {
    if (window.confirm('Are you sure you want to delete this quiz?')) {
      const updatedQuizzes = quizzes.filter(quiz => quiz.id != quizId);
      saveQuizzes(updatedQuizzes);
    }
  };

  const handleViewQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setViewMode('view');
  };

  const handleShareQuiz = (quiz) => {
    setSelectedQuiz(quiz);
    setShowSharingModal(true);
  };

  const handleStartLiveSession = (quiz) => {
    setSelectedQuiz(quiz);
    setShowLiveSessionModal(true);
  };

  const handleSessionCreated = (session) => {
    console.log('Live session created:', session);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const renderQuizList = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mr-4">
              <span className="text-white text-xl">📝</span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Quiz Management</h2>
              <p className="text-gray-600">Create, edit, and manage your quizzes</p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center"
          >
            <span className="mr-2 text-lg">+</span>
            Create New Quiz
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium mb-1">Total Quizzes</p>
              <p className="text-3xl font-bold">{quizzes.length}</p>
            </div>
            <div className="text-4xl opacity-80">📊</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium mb-1">Total Questions</p>
              <p className="text-3xl font-bold">
                {quizzes.reduce((total, quiz) => total + quiz.questions.length, 0)}
              </p>
            </div>
            <div className="text-4xl opacity-80">❓</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium mb-1">Avg Duration</p>
              <p className="text-3xl font-bold">
                {quizzes.length > 0 
                  ? Math.round(quizzes.reduce((total, quiz) => total + quiz.duration, 0) / quizzes.length)
                  : 0
                } min
              </p>
            </div>
            <div className="text-4xl opacity-80">⏱️</div>
          </div>
        </div>
      </div>

      {/* Quiz List */}
      <div className="bg-white rounded-2xl shadow-xl border border-white/20">
        <div className="p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="mr-2">📋</span>
            All Quizzes
          </h3>
          
          {quizzes.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4 opacity-50">📝</div>
              <h4 className="text-xl font-semibold text-gray-600 mb-2">No quizzes yet</h4>
              <p className="text-gray-500 mb-6">Create your first quiz to get started</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300"
              >
                Create Quiz
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {quizzes.map((quiz, index) => (
                <div
                  key={quiz.id}
                  className="group border border-gray-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition-all duration-300"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h4 className="text-lg font-bold text-gray-800 mr-3">{quiz.title}</h4>
                        <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                          {quiz.questions.length} question{quiz.questions.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{quiz.description}</p>
                      <div className="flex items-center text-xs text-gray-500 space-x-4">
                        <span className="flex items-center">
                          <span className="mr-1">⏱️</span>
                          {quiz.duration} minutes
                        </span>
                        <span className="flex items-center">
                          <span className="mr-1">📅</span>
                          Created {formatDate(quiz.createdAt)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleStartLiveSession(quiz)}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 flex items-center"
                      >
                        <span className="mr-1">🚀</span>
                        Start Live
                      </button>
                      <button
                        onClick={() => handleShareQuiz(quiz)}
                        className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 flex items-center"
                      >
                        <span className="mr-1">🔗</span>
                        Share
                      </button>
                      <button
                        onClick={() => handleViewQuiz(quiz)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 flex items-center"
                      >
                        <span className="mr-1">👁️</span>
                        View
                      </button>
                      <button
                        onClick={() => handleDeleteQuiz(quiz.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300 flex items-center"
                      >
                        <span className="mr-1">🗑️</span>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderQuizView = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-white/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setViewMode('list')}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl font-medium transition-colors duration-300 mr-4 flex items-center"
            >
              <span className="mr-2">←</span>
              Back to List
            </button>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{selectedQuiz.title}</h2>
              <p className="text-gray-600">{selectedQuiz.description}</p>
            </div>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => handleStartLiveSession(selectedQuiz)}
              className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center"
            >
              <span className="mr-2 text-lg">🚀</span>
              Start Live Session
            </button>
            <button
              onClick={() => handleShareQuiz(selectedQuiz)}
              className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white px-6 py-3 rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center"
            >
              <span className="mr-2 text-lg">🔗</span>
              Share Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Quiz Details */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-white/20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center">
              <span className="text-2xl mr-3">❓</span>
              <div>
                <p className="text-sm text-blue-600 font-medium">Questions</p>
                <p className="text-2xl font-bold text-blue-800">{selectedQuiz.questions.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
            <div className="flex items-center">
              <span className="text-2xl mr-3">⏱️</span>
              <div>
                <p className="text-sm text-green-600 font-medium">Duration</p>
                <p className="text-2xl font-bold text-green-800">{selectedQuiz.duration} min</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
            <div className="flex items-center">
              <span className="text-2xl mr-3">📅</span>
              <div>
                <p className="text-sm text-purple-600 font-medium">Created</p>
                <p className="text-lg font-bold text-purple-800">{formatDate(selectedQuiz.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Questions */}
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
            <span className="mr-2">❓</span>
            Questions & Answers
          </h3>
          
          <div className="space-y-6">
            {selectedQuiz.questions.map((question, index) => (
              <div key={question.id} className="border border-gray-200 rounded-xl p-6 bg-gray-50">
                <div className="mb-4">
                  <div className="flex items-start mb-3">
                    <span className="bg-blue-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 mt-1">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h4 className="text-lg font-semibold text-gray-800">{question.question}</h4>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  {question.options.map((option, optionIndex) => (
                    <div
                      key={optionIndex}
                      className={`p-3 rounded-lg border-2 transition-all duration-300 ${
                        question.correctAnswer === optionIndex
                          ? 'bg-green-100 border-green-500 text-green-800'
                          : 'bg-white border-gray-200 text-gray-700'
                      }`}
                    >
                      <div className="flex items-center">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-3 ${
                          question.correctAnswer === optionIndex
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-300 text-gray-600'
                        }`}>
                          {String.fromCharCode(65 + optionIndex)}
                        </span>
                        <span className="font-medium">{option}</span>
                        {question.correctAnswer === optionIndex && (
                          <span className="ml-auto text-green-600">✓ Correct</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                {question.explanation && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h5 className="font-semibold text-blue-800 text-sm mb-2">Explanation:</h5>
                    <p className="text-blue-700 text-sm">{question.explanation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {viewMode === 'list' ? renderQuizList() : renderQuizView()}
      
      {showCreateModal && (
        <QuizCreation
          onClose={() => setShowCreateModal(false)}
          onSave={handleCreateQuiz}
        />
      )}
      
      {showSharingModal && selectedQuiz && (
        <QuizSharingModal
          quiz={selectedQuiz}
          onClose={() => setShowSharingModal(false)}
        />
      )}
      
      {showLiveSessionModal && selectedQuiz && (
        <LiveSessionManager
          quiz={selectedQuiz}
          onClose={() => setShowLiveSessionModal(false)}
          onSessionCreated={handleSessionCreated}
        />
      )}
    </>
  );
};

export default QuizManager;