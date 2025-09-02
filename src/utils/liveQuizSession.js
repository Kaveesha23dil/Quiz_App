// Live Quiz Session Management
export const liveQuizStorage = {
  // Get all live sessions
  getLiveSessions: () => {
    return JSON.parse(localStorage.getItem('liveSessions') || '[]');
  },

  // Create a new live session
  createLiveSession: (quizId, adminSettings = {}) => {
    const session = {
      id: Date.now().toString(),
      quizId,
      status: 'waiting', // waiting, active, ended
      createdAt: new Date().toISOString(),
      startedAt: null,
      endedAt: null,
      participants: [],
      settings: {
        allowLateJoin: true,
        showTimer: true,
        shuffleQuestions: false,
        preventCheating: true,
        hotspotMode: true,
        maxParticipants: 50,
        ...adminSettings
      },
      adminLocation: null,
      hotspotRadius: 100, // meters
      accessCode: generateSessionCode(),
      passcode: generatePasscode(),
      results: []
    };

    const sessions = liveQuizStorage.getLiveSessions();
    sessions.push(session);
    localStorage.setItem('liveSessions', JSON.stringify(sessions));
    return session;
  },

  // Get session by ID
  getSessionById: (sessionId) => {
    const sessions = liveQuizStorage.getLiveSessions();
    return sessions.find(s => s.id === sessionId);
  },

  // Get session by access code
  getSessionByAccessCode: (accessCode) => {
    const sessions = liveQuizStorage.getLiveSessions();
    return sessions.find(s => s.accessCode === accessCode && s.status !== 'ended');
  },

  // Update session
  updateSession: (sessionId, updates) => {
    const sessions = liveQuizStorage.getLiveSessions();
    const sessionIndex = sessions.findIndex(s => s.id === sessionId);
    if (sessionIndex !== -1) {
      sessions[sessionIndex] = { ...sessions[sessionIndex], ...updates };
      localStorage.setItem('liveSessions', JSON.stringify(sessions));
      return sessions[sessionIndex];
    }
    return null;
  },

  // Start session
  startSession: (sessionId) => {
    return liveQuizStorage.updateSession(sessionId, {
      status: 'active',
      startedAt: new Date().toISOString()
    });
  },

  // End session
  endSession: (sessionId) => {
    return liveQuizStorage.updateSession(sessionId, {
      status: 'ended',
      endedAt: new Date().toISOString()
    });
  },

  // Add participant to session
  addParticipant: (sessionId, participant) => {
    const session = liveQuizStorage.getSessionById(sessionId);
    if (session) {
      const participants = [...session.participants];
      const existingIndex = participants.findIndex(p => p.userId === participant.userId);
      
      if (existingIndex !== -1) {
        participants[existingIndex] = { ...participants[existingIndex], ...participant };
      } else {
        participants.push({
          ...participant,
          joinedAt: new Date().toISOString(),
          status: 'active'
        });
      }
      
      return liveQuizStorage.updateSession(sessionId, { participants });
    }
    return null;
  },

  // Update participant status
  updateParticipant: (sessionId, userId, updates) => {
    const session = liveQuizStorage.getSessionById(sessionId);
    if (session) {
      const participants = session.participants.map(p => 
        p.userId === userId ? { ...p, ...updates } : p
      );
      return liveQuizStorage.updateSession(sessionId, { participants });
    }
    return null;
  },

  // Save participant answers
  saveParticipantAnswers: (sessionId, userId, answers) => {
    const session = liveQuizStorage.getSessionById(sessionId);
    if (session) {
      const results = [...session.results];
      const existingIndex = results.findIndex(r => r.userId === userId);
      
      const result = {
        userId,
        answers,
        submittedAt: new Date().toISOString(),
        score: calculateScore(answers, session.quizId)
      };
      
      if (existingIndex !== -1) {
        results[existingIndex] = result;
      } else {
        results.push(result);
      }
      
      return liveQuizStorage.updateSession(sessionId, { results });
    }
    return null;
  }
};

// Generate session access code
const generateSessionCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Generate session passcode (4-digit PIN)
const generatePasscode = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

// Calculate quiz score
const calculateScore = (answers, quizId) => {
  try {
    const quizzes = JSON.parse(localStorage.getItem('quizzes') || '[]');
    // Handle both string and number IDs
    const quiz = quizzes.find(q => q.id == quizId);
    
    if (!quiz) return 0;
    
    let correct = 0;
    const total = quiz.questions.length;
    
    quiz.questions.forEach((question, index) => {
      if (answers[index] === question.correctAnswer) {
        correct++;
      }
    });
    
    return Math.round((correct / total) * 100);
  } catch (error) {
    console.error('Error calculating score:', error);
    return 0;
  }
};

// Location utilities for hotspot functionality
export const locationUtils = {
  // Get current location
  getCurrentLocation: () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported'));
        return;
      }
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    });
  },

  // Calculate distance between two points (in meters)
  calculateDistance: (lat1, lon1, lat2, lon2) => {
    const R = 6371000; // Earth's radius in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  },

  // Check if user is within hotspot range
  isWithinHotspot: (userLocation, adminLocation, radiusInMeters) => {
    const distance = locationUtils.calculateDistance(
      userLocation.latitude, userLocation.longitude,
      adminLocation.latitude, adminLocation.longitude
    );
    return distance <= radiusInMeters;
  }
};

// Session monitoring utilities
export const sessionMonitor = {
  // Track user activity
  trackActivity: (sessionId, userId, activity) => {
    const key = `session_${sessionId}_user_${userId}_activities`;
    const activities = JSON.parse(localStorage.getItem(key) || '[]');
    activities.push({
      ...activity,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem(key, JSON.stringify(activities));
  },

  // Get user activities
  getUserActivities: (sessionId, userId) => {
    const key = `session_${sessionId}_user_${userId}_activities`;
    return JSON.parse(localStorage.getItem(key) || '[]');
  },

  // Log security violation
  logSecurityViolation: (sessionId, userId, violation) => {
    sessionMonitor.trackActivity(sessionId, userId, {
      type: 'security_violation',
      violation: violation.type,
      details: violation.details,
      severity: violation.severity || 'medium'
    });
  },

  // Check if user has violations
  hasSecurityViolations: (sessionId, userId) => {
    const activities = sessionMonitor.getUserActivities(sessionId, userId);
    return activities.some(activity => activity.type === 'security_violation');
  }
};