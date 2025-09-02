// Quiz storage utilities
export const quizStorage = {
  // Get all quizzes
  getQuizzes: () => {
    return JSON.parse(localStorage.getItem('quizzes') || '[]');
  },

  // Save quiz
  saveQuiz: (quiz) => {
    const quizzes = quizStorage.getQuizzes();
    const existingIndex = quizzes.findIndex(q => q.id === quiz.id);
    
    if (existingIndex >= 0) {
      quizzes[existingIndex] = quiz;
    } else {
      quizzes.push(quiz);
    }
    
    localStorage.setItem('quizzes', JSON.stringify(quizzes));
    return quiz;
  },

  // Delete quiz
  deleteQuiz: (quizId) => {
    const quizzes = quizStorage.getQuizzes();
    const filteredQuizzes = quizzes.filter(q => q.id != quizId);
    localStorage.setItem('quizzes', JSON.stringify(filteredQuizzes));
    return filteredQuizzes;
  },

  // Get quiz by ID
  getQuizById: (quizId) => {
    const quizzes = quizStorage.getQuizzes();
    // Handle both string and number IDs for compatibility
    return quizzes.find(q => q.id == quizId);
  },

  // Quiz attempts storage
  getQuizAttempts: () => {
    return JSON.parse(localStorage.getItem('quizAttempts') || '[]');
  },

  // Save quiz attempt
  saveQuizAttempt: (attempt) => {
    const attempts = quizStorage.getQuizAttempts();
    attempts.push({
      ...attempt,
      id: Date.now(),
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('quizAttempts', JSON.stringify(attempts));
    return attempt;
  },

  // Get attempts for specific quiz
  getQuizAttemptsById: (quizId) => {
    const attempts = quizStorage.getQuizAttempts();
    return attempts.filter(attempt => attempt.quizId === quizId);
  },

  // Get attempts by user
  getUserAttempts: (userId) => {
    const attempts = quizStorage.getQuizAttempts();
    return attempts.filter(attempt => attempt.userId === userId);
  }
};

// Sample quiz data for testing
export const sampleQuizzes = [
  {
    id: 1,
    title: "JavaScript Fundamentals",
    description: "Test your knowledge of JavaScript basics including variables, functions, and control structures.",
    duration: 15,
    createdAt: "2024-01-15T10:00:00.000Z",
    questions: [
      {
        id: 1,
        question: "What is the correct way to declare a variable in JavaScript?",
        options: ["var myVar = 5;", "variable myVar = 5;", "v myVar = 5;", "declare myVar = 5;"],
        correctAnswer: 0,
        explanation: "The 'var' keyword is used to declare variables in JavaScript."
      },
      {
        id: 2,
        question: "Which of the following is NOT a JavaScript data type?",
        options: ["String", "Boolean", "Integer", "Object"],
        correctAnswer: 2,
        explanation: "JavaScript doesn't have a specific 'Integer' data type. Numbers are represented as the 'Number' type."
      },
      {
        id: 3,
        question: "What does '===' operator do in JavaScript?",
        options: ["Assigns value", "Compares value only", "Compares value and type", "Compares type only"],
        correctAnswer: 2,
        explanation: "The '===' operator performs strict equality comparison, checking both value and type."
      }
    ]
  },
  {
    id: 2,
    title: "React Basics",
    description: "Learn the fundamentals of React including components, props, and state management.",
    duration: 20,
    createdAt: "2024-01-20T14:30:00.000Z",
    questions: [
      {
        id: 1,
        question: "What is JSX?",
        options: ["JavaScript XML", "Java Syntax Extension", "JSON XML", "JavaScript Extension"],
        correctAnswer: 0,
        explanation: "JSX stands for JavaScript XML and allows you to write HTML-like syntax in JavaScript."
      },
      {
        id: 2,
        question: "How do you pass data to a React component?",
        options: ["Through state", "Through props", "Through context", "Through refs"],
        correctAnswer: 1,
        explanation: "Props are the primary way to pass data from parent to child components in React."
      }
    ]
  }
];

// Initialize sample data if no quizzes exist
export const initializeSampleData = () => {
  const existingQuizzes = quizStorage.getQuizzes();
  if (existingQuizzes.length === 0) {
    sampleQuizzes.forEach(quiz => quizStorage.saveQuiz(quiz));
  }
};