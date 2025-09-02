import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import UserLogin from './components/UserLogin';
import UserRegistration from './components/UserRegistration';
import AdminLogin from './components/AdminLogin';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import QuizAccess from './pages/QuizAccess';
import SecureQuizTaking from './pages/SecureQuizTaking';
import TakeQuiz from './pages/TakeQuiz';

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/user-login" element={<UserLogin />} />
            <Route path="/user-register" element={<UserRegistration />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/quiz/:accessCode?" element={<QuizAccess />} />
            <Route path="/live-session/:sessionId" element={<SecureQuizTaking />} />
            <Route path="/take-quiz/:sessionId" element={<TakeQuiz />} />
            
            <Route 
              path="/user-dashboard" 
              element={
                <ProtectedRoute>
                  <UserDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/admin-dashboard" 
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
    </ThemeProvider>
  );
};

export default App;