import React, { useState, useEffect } from 'react';
import { 
  generateSharingData, 
  generateQRCode, 
  quizSharingStorage, 
  formatSharingInfo 
} from '../utils/quizSharing';

const QuizSharingModal = ({ quiz, onClose }) => {
  const [sharingData, setSharingData] = useState(null);
  const [qrCodeDataURL, setQrCodeDataURL] = useState(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [activeTab, setActiveTab] = useState('share'); // 'share' or 'manage'

  useEffect(() => {
    const initializeSharing = async () => {
      try {
        // Check if quiz is already shared
        let existingSharing = quizSharingStorage.getSharedQuizByQuizId(quiz.id);
        
        if (!existingSharing) {
          // Generate new sharing data
          existingSharing = generateSharingData(quiz.id);
          quizSharingStorage.saveSharedQuiz(existingSharing);
        }
        
        setSharingData(existingSharing);
        
        // Generate QR code
        const qrCode = await generateQRCode(existingSharing.shareUrl, {
          width: 256,
          darkColor: '#1f2937',
          lightColor: '#ffffff'
        });
        setQrCodeDataURL(qrCode);
        
      } catch (error) {
        console.error('Error initializing sharing:', error);
      } finally {
        setIsGenerating(false);
      }
    };

    initializeSharing();
  }, [quiz.id]);

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback(`${type} copied!`);
      setTimeout(() => setCopyFeedback(''), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
      setCopyFeedback('Failed to copy');
      setTimeout(() => setCopyFeedback(''), 2000);
    }
  };

  const downloadQRCode = () => {
    if (qrCodeDataURL) {
      const link = document.createElement('a');
      link.download = `quiz-${quiz.title.replace(/[^a-zA-Z0-9]/g, '-')}-qr.png`;
      link.href = qrCodeDataURL;
      link.click();
    }
  };

  const regenerateAccessCode = async () => {
    setIsGenerating(true);
    try {
      const newSharingData = generateSharingData(quiz.id);
      quizSharingStorage.saveSharedQuiz(newSharingData);
      setSharingData(newSharingData);
      
      // Generate new QR code
      const qrCode = await generateQRCode(newSharingData.shareUrl, {
        width: 256,
        darkColor: '#1f2937',
        lightColor: '#ffffff'
      });
      setQrCodeDataURL(qrCode);
      
    } catch (error) {
      console.error('Error regenerating code:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleQuizAccess = () => {
    if (sharingData) {
      const updatedData = {
        ...sharingData,
        isActive: !sharingData.isActive
      };
      quizSharingStorage.saveSharedQuiz(updatedData);
      setSharingData(updatedData);
    }
  };

  if (isGenerating) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Generating Sharing Code</h3>
            <p className="text-gray-600">Please wait while we create your quiz sharing information...</p>
          </div>
        </div>
      </div>
    );
  }

  const formattedInfo = sharingData ? formatSharingInfo(sharingData) : null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mr-4">
                <span className="text-2xl">🔗</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold">Share Quiz</h2>
                <p className="text-purple-100">{quiz.title}</p>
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

        {/* Tabs */}
        <div className="bg-gray-50 border-b px-6">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('share')}
              className={`px-6 py-3 font-semibold rounded-t-lg transition-all duration-300 ${
                activeTab === 'share'
                  ? 'bg-white text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="mr-2">📤</span>
              Share Quiz
            </button>
            <button
              onClick={() => setActiveTab('manage')}
              className={`px-6 py-3 font-semibold rounded-t-lg transition-all duration-300 ${
                activeTab === 'manage'
                  ? 'bg-white text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <span className="mr-2">⚙️</span>
              Manage Access
            </button>
          </div>
        </div>

        <div className="p-6 max-h-[calc(90vh-200px)] overflow-y-auto">
          {activeTab === 'share' && (
            <div className="space-y-8">
              {/* Status Badge */}
              <div className="flex justify-center">
                <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${
                  sharingData?.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  <span className="mr-2">{sharingData?.isActive ? '✅' : '❌'}</span>
                  {sharingData?.isActive ? 'Quiz is accessible' : 'Quiz access disabled'}
                </span>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {/* QR Code Section */}
                <div className="text-center">
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-center">
                    <span className="mr-2">📱</span>
                    QR Code
                  </h3>
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200">
                    {qrCodeDataURL && (
                      <div className="space-y-4">
                        <img 
                          src={qrCodeDataURL} 
                          alt="Quiz QR Code" 
                          className="mx-auto rounded-xl shadow-lg"
                        />
                        <p className="text-sm text-gray-600">
                          Scan with your phone to access the quiz
                        </p>
                        <button
                          onClick={downloadQRCode}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-300"
                        >
                          <span className="mr-2">⬇️</span>
                          Download QR Code
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Access Details Section */}
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <span className="mr-2">🔑</span>
                    Access Information
                  </h3>
                  <div className="space-y-4">
                    {/* Share URL */}
                    <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Share URL</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={formattedInfo?.shareUrl || ''}
                          readOnly
                          className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm"
                        />
                        <button
                          onClick={() => copyToClipboard(formattedInfo?.shareUrl, 'URL')}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-300"
                        >
                          📋
                        </button>
                      </div>
                    </div>

                    {/* Access Code */}
                    <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                      <label className="block text-sm font-semibold text-blue-700 mb-2">Access Code</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={formattedInfo?.accessCode || ''}
                          readOnly
                          className="flex-1 px-3 py-2 bg-white border border-blue-300 rounded-lg text-lg font-mono font-bold text-blue-800 text-center"
                        />
                        <button
                          onClick={() => copyToClipboard(formattedInfo?.accessCode, 'Access Code')}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-300"
                        >
                          📋
                        </button>
                      </div>
                    </div>

                    {/* Passcode */}
                    <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                      <label className="block text-sm font-semibold text-green-700 mb-2">Passcode</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          value={formattedInfo?.passcode || ''}
                          readOnly
                          className="flex-1 px-3 py-2 bg-white border border-green-300 rounded-lg text-lg font-mono font-bold text-green-800 text-center"
                        />
                        <button
                          onClick={() => copyToClipboard(formattedInfo?.passcode, 'Passcode')}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-300"
                        >
                          📋
                        </button>
                      </div>
                    </div>

                    {/* Copy Feedback */}
                    {copyFeedback && (
                      <div className="text-center">
                        <span className="text-green-600 font-semibold text-sm">{copyFeedback}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Instructions */}
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <h4 className="font-bold text-blue-800 mb-3 flex items-center">
                  <span className="mr-2">ℹ️</span>
                  How to share this quiz:
                </h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-700">
                  <div>
                    <h5 className="font-semibold mb-2">Option 1: QR Code</h5>
                    <ul className="space-y-1">
                      <li>• Download the QR code image</li>
                      <li>• Share it via email, chat, or print</li>
                      <li>• Students scan to access the quiz</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold mb-2">Option 2: Manual Access</h5>
                    <ul className="space-y-1">
                      <li>• Share the URL link directly</li>
                      <li>• Or give students the Access Code</li>
                      <li>• They'll need the Passcode to start</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'manage' && (
            <div className="space-y-6">
              {/* Quiz Access Control */}
              <div className="bg-white border border-gray-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <span className="mr-2">🔒</span>
                  Access Control
                </h3>
                
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-800">Quiz Access</h4>
                    <p className="text-sm text-gray-600">
                      {sharingData?.isActive ? 'Students can access this quiz' : 'Quiz access is disabled'}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sharingData?.isActive || false}
                      onChange={toggleQuizAccess}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                </div>

                <button
                  onClick={regenerateAccessCode}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition-colors duration-300 flex items-center"
                >
                  <span className="mr-2">🔄</span>
                  Regenerate Access Code
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  This will create new access code and passcode. Previous codes will no longer work.
                </p>
              </div>

              {/* Quiz Information */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <span className="mr-2">📊</span>
                  Quiz Information
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Current Access Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Access Code:</span>
                        <span className="font-mono font-bold text-blue-600">{formattedInfo?.accessCode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Passcode:</span>
                        <span className="font-mono font-bold text-green-600">{formattedInfo?.passcode}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Created:</span>
                        <span className="text-gray-800">{formattedInfo?.createdDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="text-gray-800">{formattedInfo?.createdTime}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Quiz Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Questions:</span>
                        <span className="text-gray-800">{quiz.questions.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Duration:</span>
                        <span className="text-gray-800">{quiz.duration} minutes</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Status:</span>
                        <span className={`font-semibold ${sharingData?.isActive ? 'text-green-600' : 'text-red-600'}`}>
                          {sharingData?.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-400 transition-colors duration-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuizSharingModal;