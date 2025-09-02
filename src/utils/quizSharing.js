import QRCode from 'qrcode';

// Generate random access code (6 characters alphanumeric)
export const generateAccessCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Generate random passcode (4 digits)
export const generatePasscode = () => {
  return Math.floor(1000 + Math.random() * 9000).toString();
};

// Generate sharing data for a quiz
export const generateSharingData = (quizId) => {
  const accessCode = generateAccessCode();
  const passcode = generatePasscode();
  const shareUrl = `${window.location.origin}/quiz/${accessCode}`;
  
  return {
    quizId,
    accessCode,
    passcode,
    shareUrl,
    createdAt: new Date().toISOString(),
    isActive: true
  };
};

// Generate QR code as data URL
export const generateQRCode = async (text, options = {}) => {
  try {
    const qrDataURL = await QRCode.toDataURL(text, {
      width: options.width || 300,
      margin: options.margin || 2,
      color: {
        dark: options.darkColor || '#000000',
        light: options.lightColor || '#FFFFFF'
      },
      errorCorrectionLevel: 'M'
    });
    return qrDataURL;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};

// Quiz sharing storage
export const quizSharingStorage = {
  // Get all shared quizzes
  getSharedQuizzes: () => {
    return JSON.parse(localStorage.getItem('sharedQuizzes') || '[]');
  },

  // Save shared quiz data
  saveSharedQuiz: (sharingData) => {
    const sharedQuizzes = quizSharingStorage.getSharedQuizzes();
    const existingIndex = sharedQuizzes.findIndex(s => s.quizId === sharingData.quizId);
    
    if (existingIndex >= 0) {
      sharedQuizzes[existingIndex] = sharingData;
    } else {
      sharedQuizzes.push(sharingData);
    }
    
    localStorage.setItem('sharedQuizzes', JSON.stringify(sharedQuizzes));
    return sharingData;
  },

  // Get sharing data by access code
  getSharedQuizByAccessCode: (accessCode) => {
    const sharedQuizzes = quizSharingStorage.getSharedQuizzes();
    return sharedQuizzes.find(s => s.accessCode === accessCode && s.isActive);
  },

  // Get sharing data by quiz ID
  getSharedQuizByQuizId: (quizId) => {
    const sharedQuizzes = quizSharingStorage.getSharedQuizzes();
    return sharedQuizzes.find(s => s.quizId == quizId);
  },

  // Deactivate shared quiz
  deactivateSharedQuiz: (quizId) => {
    const sharedQuizzes = quizSharingStorage.getSharedQuizzes();
    const updatedQuizzes = sharedQuizzes.map(s => 
      s.quizId == quizId ? { ...s, isActive: false } : s
    );
    localStorage.setItem('sharedQuizzes', JSON.stringify(updatedQuizzes));
    return updatedQuizzes;
  },

  // Delete shared quiz data
  deleteSharedQuiz: (quizId) => {
    const sharedQuizzes = quizSharingStorage.getSharedQuizzes();
    const filteredQuizzes = sharedQuizzes.filter(s => s.quizId != quizId);
    localStorage.setItem('sharedQuizzes', JSON.stringify(filteredQuizzes));
    return filteredQuizzes;
  }
};

// Validate access attempt
export const validateQuizAccess = (accessCode, passcode) => {
  const sharedQuiz = quizSharingStorage.getSharedQuizByAccessCode(accessCode);
  
  if (!sharedQuiz) {
    return { isValid: false, error: 'Quiz not found or access code is invalid' };
  }
  
  if (!sharedQuiz.isActive) {
    return { isValid: false, error: 'This quiz is no longer available' };
  }
  
  if (sharedQuiz.passcode !== passcode) {
    return { isValid: false, error: 'Incorrect passcode' };
  }
  
  return { isValid: true, quizId: sharedQuiz.quizId };
};

// Format sharing info for display
export const formatSharingInfo = (sharingData) => {
  return {
    accessCode: sharingData.accessCode,
    passcode: sharingData.passcode,
    shareUrl: sharingData.shareUrl,
    createdDate: new Date(sharingData.createdAt).toLocaleDateString(),
    createdTime: new Date(sharingData.createdAt).toLocaleTimeString(),
    isActive: sharingData.isActive
  };
};