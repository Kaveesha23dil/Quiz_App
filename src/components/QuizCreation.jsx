import React, { useState } from 'react';
import { generateSharingData, quizSharingStorage } from '../utils/quizSharing';

const QuizCreation = ({ onClose, onSave }) => {
  const [quiz, setQuiz] = useState({
    id: Date.now(),
    title: '',
    description: '',
    duration: 30,
    questions: [
      {
        id: 1,
        question: '',
        options: ['', '', '', ''],
        correctAnswer: 0,
        explanation: ''
      }
    ],
    createdAt: new Date().toISOString()
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [errors, setErrors] = useState({});

  const validateQuiz = () => {
    const newErrors = {};
    
    if (!quiz.title.trim()) {
      newErrors.title = 'Quiz title is required';
    }
    
    if (!quiz.description.trim()) {
      newErrors.description = 'Quiz description is required';
    }

    if (quiz.duration < 1 || quiz.duration > 180) {
      newErrors.duration = 'Duration must be between 1 and 180 minutes';
    }

    quiz.questions.forEach((question, index) => {
      if (!question.question.trim()) {
        newErrors[`question_${index}`] = 'Question text is required';
      }
      
      const filledOptions = question.options.filter(option => option.trim() !== '');
      if (filledOptions.length < 2) {
        newErrors[`options_${index}`] = 'At least 2 options are required';
      }

      if (!question.options[question.correctAnswer]?.trim()) {
        newErrors[`correct_${index}`] = 'Correct answer cannot be empty';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleQuizChange = (field, value) => {
    setQuiz(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuestionChange = (questionIndex, field, value) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map((q, index) => 
        index === questionIndex ? { ...q, [field]: value } : q
      )
    }));
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.map((q, index) => 
        index === questionIndex 
          ? {
              ...q,
              options: q.options.map((opt, oIndex) => 
                oIndex === optionIndex ? value : opt
              )
            }
          : q
      )
    }));
  };

  const addQuestion = () => {
    const newQuestion = {
      id: Date.now(),
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      explanation: ''
    };
    
    setQuiz(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));
    
    setCurrentQuestionIndex(quiz.questions.length);
  };

  const removeQuestion = (questionIndex) => {
    if (quiz.questions.length === 1) return;
    
    setQuiz(prev => ({
      ...prev,
      questions: prev.questions.filter((_, index) => index !== questionIndex)
    }));
    
    if (currentQuestionIndex >= quiz.questions.length - 1) {
      setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1));
    }
  };

  const handleSave = () => {
    if (validateQuiz()) {
      // Save the quiz
      onSave(quiz);
      
      // Generate and save sharing data automatically
      const sharingData = generateSharingData(quiz.id);
      quizSharingStorage.saveSharedQuiz(sharingData);
      
      onClose();
    }
  };

  const currentQuestion = quiz.questions[currentQuestionIndex];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mr-4">
                <span className="text-2xl">📝</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">Create New Quiz</h2>
                <p className="text-blue-100">Design your quiz with questions and answers</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-all duration-300"
            >
              <span className="text-xl">✕</span>
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-120px)]">
          {/* Sidebar */}
          <div className="w-80 bg-gray-50 border-r p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Quiz Details */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="mr-2">ℹ️</span>
                  Quiz Details
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Title</label>
                    <input
                      type="text"
                      value={quiz.title}
                      onChange={(e) => handleQuizChange('title', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.title ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter quiz title"
                    />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                    <textarea
                      value={quiz.description}
                      onChange={(e) => handleQuizChange('description', e.target.value)}
                      rows="3"
                      className={`w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                        errors.description ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Describe your quiz"
                    />
                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Duration (minutes)</label>
                    <input
                      type="number"
                      value={quiz.duration}
                      onChange={(e) => handleQuizChange('duration', parseInt(e.target.value))}
                      min="1"
                      max="180"
                      className={`w-full px-3 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.duration ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.duration && <p className="text-red-500 text-xs mt-1">{errors.duration}</p>}
                  </div>
                </div>
              </div>

              {/* Questions List */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <span className="mr-2">❓</span>
                    Questions ({quiz.questions.length})
                  </h3>
                  <button
                    onClick={addQuestion}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors duration-300"
                  >
                    + Add
                  </button>
                </div>
                
                <div className="space-y-2">
                  {quiz.questions.map((question, index) => (
                    <div
                      key={question.id}
                      className={`p-3 rounded-xl cursor-pointer transition-all duration-300 ${
                        currentQuestionIndex === index
                          ? 'bg-blue-100 border-2 border-blue-300'
                          : 'bg-white border border-gray-200 hover:bg-gray-50'
                      }`}
                      onClick={() => setCurrentQuestionIndex(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <span className="w-6 h-6 bg-blue-500 text-white rounded-full text-xs flex items-center justify-center font-semibold">
                            {index + 1}
                          </span>
                          <span className="ml-2 text-sm font-medium text-gray-700 truncate">
                            {question.question || `Question ${index + 1}`}
                          </span>
                        </div>
                        {quiz.questions.length > 1 && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeQuestion(index);
                            }}
                            className="text-red-500 hover:text-red-700 text-sm"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                      {errors[`question_${index}`] && (
                        <p className="text-red-500 text-xs mt-1">{errors[`question_${index}`]}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800">
                    Question {currentQuestionIndex + 1}
                  </h3>
                  <div className="text-sm text-gray-500">
                    {currentQuestionIndex + 1} of {quiz.questions.length}
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Question Text */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Question</label>
                    <textarea
                      value={currentQuestion.question}
                      onChange={(e) => handleQuestionChange(currentQuestionIndex, 'question', e.target.value)}
                      rows="3"
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                        errors[`question_${currentQuestionIndex}`] ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Enter your question here..."
                    />
                  </div>

                  {/* Options */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Answer Options</label>
                    <div className="space-y-3">
                      {currentQuestion.options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center space-x-3">
                          <input
                            type="radio"
                            name={`correct-${currentQuestionIndex}`}
                            checked={currentQuestion.correctAnswer === optionIndex}
                            onChange={() => handleQuestionChange(currentQuestionIndex, 'correctAnswer', optionIndex)}
                            className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                          />
                          <div className="flex-1">
                            <input
                              type="text"
                              value={option}
                              onChange={(e) => handleOptionChange(currentQuestionIndex, optionIndex, e.target.value)}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`}
                            />
                          </div>
                          <div className="text-xs text-gray-500 w-20 text-center">
                            {currentQuestion.correctAnswer === optionIndex && (
                              <span className="text-green-600 font-semibold">✓ Correct</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {errors[`options_${currentQuestionIndex}`] && (
                      <p className="text-red-500 text-xs mt-2">{errors[`options_${currentQuestionIndex}`]}</p>
                    )}
                    {errors[`correct_${currentQuestionIndex}`] && (
                      <p className="text-red-500 text-xs mt-2">{errors[`correct_${currentQuestionIndex}`]}</p>
                    )}
                  </div>

                  {/* Explanation */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Explanation (Optional)
                    </label>
                    <textarea
                      value={currentQuestion.explanation}
                      onChange={(e) => handleQuestionChange(currentQuestionIndex, 'explanation', e.target.value)}
                      rows="2"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      placeholder="Explain why this answer is correct..."
                    />
                  </div>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400 transition-colors duration-300"
                >
                  ← Previous
                </button>
                <button
                  onClick={() => setCurrentQuestionIndex(Math.min(quiz.questions.length - 1, currentQuestionIndex + 1))}
                  disabled={currentQuestionIndex === quiz.questions.length - 1}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-400 transition-colors duration-300"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {quiz.questions.length} question{quiz.questions.length !== 1 ? 's' : ''} • {quiz.duration} minutes
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-400 transition-colors duration-300"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300"
            >
              Save Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizCreation;