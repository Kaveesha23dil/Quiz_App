import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { liveQuizStorage, locationUtils } from '../utils/liveQuizSession';
import { useTheme } from '../contexts/ThemeContext';

const LiveSessionManager = ({ quiz, onClose, onSessionCreated }) => {
  const [step, setStep] = useState('setup'); // setup, location, active, monitoring
  const [session, setSession] = useState(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const { isDark } = useTheme();
  const [sessionSettings, setSessionSettings] = useState({
    allowLateJoin: true,
    showTimer: true,
    shuffleQuestions: false,
    preventCheating: true,
    hotspotMode: true,
    maxParticipants: 50,
    hotspotRadius: 100
  });
  const [adminLocation, setAdminLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [participants, setParticipants] = useState([]);

  // Get admin's location for hotspot
  const getAdminLocation = async () => {
    setIsLoadingLocation(true);
    setLocationError('');
    
    try {
      const location = await locationUtils.getCurrentLocation();
      setAdminLocation(location);
      
      // Create session now that we have the location
      const newSession = liveQuizStorage.createLiveSession(quiz.id, sessionSettings);
      
      // Update session with admin location
      liveQuizStorage.updateSession(newSession.id, {
        adminLocation: location,
        hotspotRadius: sessionSettings.hotspotRadius
      });

      setSession(newSession);
      console.log('Session created successfully:', newSession.id);
      
      // Wait for QR code generation before showing active step
      await generateQRCode(newSession);
      
      if (onSessionCreated) {
        onSessionCreated(newSession);
      }
      
      // Small delay to ensure state is updated
      setTimeout(() => setStep('active'), 100);
    } catch (error) {
      setLocationError('Unable to get location. Please enable location services and try again.');
      console.error('Location error:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  // Generate QR Code
  const generateQRCode = async (session) => {
    try {
      const quizUrl = `${window.location.origin}/live-session/${session.id}`;
      console.log('Generating QR code for URL:', quizUrl);
      const dataUrl = await QRCode.toDataURL(quizUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: isDark ? '#ffffff' : '#000000',
          light: isDark ? '#1f2937' : '#ffffff'
        },
        errorCorrectionLevel: 'M'
      });
      setQrCodeDataUrl(dataUrl);
      console.log('QR code generated successfully');
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  // Create live session
  const createSession = async () => {
    if (sessionSettings.hotspotMode && !adminLocation) {
      setStep('location');
      return;
    }

    const newSession = liveQuizStorage.createLiveSession(quiz.id, sessionSettings);
    
    if (adminLocation) {
      liveQuizStorage.updateSession(newSession.id, {
        adminLocation,
        hotspotRadius: sessionSettings.hotspotRadius
      });
    }

    setSession(newSession);
    console.log('Session created successfully:', newSession.id);
    
    // Wait for QR code generation
    await generateQRCode(newSession);
    
    if (onSessionCreated) {
      onSessionCreated(newSession);
    }

    // Small delay to ensure state is updated
    if (sessionSettings.hotspotMode && adminLocation) {
      setTimeout(() => setStep('active'), 100);
    } else {
      setTimeout(() => setStep('monitoring'), 100);
    }
  };

  // Start the quiz session
  const startSession = () => {
    if (session) {
      const updatedSession = liveQuizStorage.startSession(session.id);
      setSession(updatedSession);
      setStep('monitoring');
    }
  };

  // End the quiz session
  const endSession = () => {
    if (session && window.confirm('Are you sure you want to end this session? This cannot be undone.')) {
      const updatedSession = liveQuizStorage.endSession(session.id);
      setSession(updatedSession);
    }
  };

  // Load participants periodically
  useEffect(() => {
    if (session && (step === 'active' || step === 'monitoring')) {
      const interval = setInterval(() => {
        const updatedSession = liveQuizStorage.getSessionById(session.id);
        if (updatedSession) {
          setSession(updatedSession);
          setParticipants(updatedSession.participants || []);
        }
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [session, step]);

  const renderSetupStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white text-2xl">🎯</span>
        </div>
        <h3 className={`text-2xl font-bold mb-2 ${
          isDark ? 'text-white' : 'text-gray-800'
        }`}>Live Session Setup</h3>
        <p className={`${
          isDark ? 'text-gray-300' : 'text-gray-600'
        }`}>Configure settings for "{quiz.title}"</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Basic Settings */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-800 flex items-center">
            <span className="mr-2">⚙️</span>
            Basic Settings
          </h4>
          
          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <span className="font-medium text-gray-800">Allow Late Join</span>
              <p className="text-sm text-gray-600">Students can join after session starts</p>
            </div>
            <input
              type="checkbox"
              checked={sessionSettings.allowLateJoin}
              onChange={(e) => setSessionSettings(prev => ({ ...prev, allowLateJoin: e.target.checked }))}
              className="w-5 h-5 text-blue-600"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <span className="font-medium text-gray-800">Show Timer</span>
              <p className="text-sm text-gray-600">Display countdown timer to students</p>
            </div>
            <input
              type="checkbox"
              checked={sessionSettings.showTimer}
              onChange={(e) => setSessionSettings(prev => ({ ...prev, showTimer: e.target.checked }))}
              className="w-5 h-5 text-blue-600"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <span className="font-medium text-gray-800">Shuffle Questions</span>
              <p className="text-sm text-gray-600">Randomize question order for each student</p>
            </div>
            <input
              type="checkbox"
              checked={sessionSettings.shuffleQuestions}
              onChange={(e) => setSessionSettings(prev => ({ ...prev, shuffleQuestions: e.target.checked }))}
              className="w-5 h-5 text-blue-600"
            />
          </label>
        </div>

        {/* Security Settings */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-800 flex items-center">
            <span className="mr-2">🔒</span>
            Security Settings
          </h4>

          <label className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
            <div>
              <span className="font-medium text-red-800">Anti-Cheat Mode</span>
              <p className="text-sm text-red-600">Prevents copying, screenshots, and tab switching</p>
            </div>
            <input
              type="checkbox"
              checked={sessionSettings.preventCheating}
              onChange={(e) => setSessionSettings(prev => ({ ...prev, preventCheating: e.target.checked }))}
              className="w-5 h-5 text-red-600"
            />
          </label>

          <label className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div>
              <span className="font-medium text-blue-800">Hotspot Mode</span>
              <p className="text-sm text-blue-600">Restrict access to your physical location</p>
            </div>
            <input
              type="checkbox"
              checked={sessionSettings.hotspotMode}
              onChange={(e) => setSessionSettings(prev => ({ ...prev, hotspotMode: e.target.checked }))}
              className="w-5 h-5 text-blue-600"
            />
          </label>

          {sessionSettings.hotspotMode && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <label className="block">
                <span className="font-medium text-blue-800 mb-2 block">Hotspot Radius (meters)</span>
                <input
                  type="number"
                  min="10"
                  max="1000"
                  value={sessionSettings.hotspotRadius}
                  onChange={(e) => setSessionSettings(prev => ({ ...prev, hotspotRadius: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-xs text-blue-600 mt-1">Students must be within this distance to join</p>
              </label>
            </div>
          )}

          <div className="p-3 bg-gray-50 rounded-lg">
            <label className="block">
              <span className="font-medium text-gray-800 mb-2 block">Max Participants</span>
              <input
                type="number"
                min="1"
                max="500"
                value={sessionSettings.maxParticipants}
                onChange={(e) => setSessionSettings(prev => ({ ...prev, maxParticipants: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </label>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3">
        <button
          onClick={onClose}
          className="px-6 py-2 bg-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-400 transition-colors duration-300"
        >
          Cancel
        </button>
        <button
          onClick={createSession}
          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300"
        >
          Create Session
        </button>
      </div>
    </div>
  );

  const renderLocationStep = () => (
    <div className="space-y-6 text-center">
      <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
        <span className="text-white text-2xl">📍</span>
      </div>
      <h3 className="text-2xl font-bold text-gray-800 mb-2">Set Your Location</h3>
      <p className="text-gray-600 mb-6">
        Students will only be able to join the quiz when they are within {sessionSettings.hotspotRadius} meters of your location.
      </p>

      {locationError && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-700">{locationError}</p>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
        <h4 className="font-semibold text-blue-800 mb-2">Location Requirements:</h4>
        <ul className="text-sm text-blue-700 space-y-1 text-left">
          <li>• Enable location services in your browser</li>
          <li>• Allow location access when prompted</li>
          <li>• Ensure GPS is enabled on your device</li>
          <li>• Stay in this location during the quiz</li>
        </ul>
      </div>

      <button
        onClick={getAdminLocation}
        disabled={isLoadingLocation}
        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
      >
        {isLoadingLocation ? (
          <span className="flex items-center">
            <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"></div>
            Getting Location...
          </span>
        ) : (
          'Get My Location'
        )}
      </button>

      <div className="flex justify-center space-x-3 mt-6">
        <button
          onClick={() => setStep('setup')}
          className="px-6 py-2 bg-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-400 transition-colors duration-300"
        >
          Back
        </button>
        <button
          onClick={() => {
            setSessionSettings(prev => ({ ...prev, hotspotMode: false }));
            createSession();
          }}
          className="px-6 py-2 bg-orange-500 text-white rounded-xl font-medium hover:bg-orange-600 transition-colors duration-300"
        >
          Skip Location (Disable Hotspot)
        </button>
      </div>
    </div>
  );

  const renderActiveStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white text-2xl">🎯</span>
        </div>
        <h3 className={`text-2xl font-bold mb-2 ${
          isDark ? 'text-white' : 'text-gray-800'
        }`}>Session Ready</h3>
        <p className={isDark ? 'text-gray-300' : 'text-gray-600'}>Share the access code with your students</p>
      </div>

      {/* Debug Info - Remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-red-100 border border-red-300 rounded-lg p-4 mb-4">
          <h4 className="font-bold text-red-800">Debug Info:</h4>
          <p className="text-red-700 text-sm">Session: {session ? 'Available' : 'null'}</p>
          <p className="text-red-700 text-sm">Access Code: {session?.accessCode || 'Not set'}</p>
          <p className="text-red-700 text-sm">Passcode: {session?.passcode || 'Not set'}</p>
          <p className="text-red-700 text-sm">QR Code: {qrCodeDataUrl ? 'Generated' : 'Not generated'}</p>
          <p className="text-red-700 text-sm">Step: {step}</p>
        </div>
      )}

      {/* Session Info with QR Code */}
      <div className={`border rounded-xl p-6 ${
        isDark 
          ? 'bg-gradient-to-r from-gray-800 to-gray-700 border-gray-600' 
          : 'bg-gradient-to-r from-green-50 to-blue-50 border-green-200'
      }`}>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Access Code */}
          <div className="text-center">
            <h4 className={`font-semibold mb-2 ${
              isDark ? 'text-gray-200' : 'text-gray-800'
            }`}>Access Code</h4>
            <div className={`border-2 rounded-lg p-4 ${
              isDark 
                ? 'bg-gray-900 border-blue-500' 
                : 'bg-white border-green-300'
            }`}>
              {session?.accessCode ? (
                <span className={`text-2xl font-mono font-bold ${
                  isDark ? 'text-blue-400' : 'text-green-800'
                }`}>{session.accessCode}</span>
              ) : (
                <span className={`text-xl ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                }`}>Loading...</span>
              )}
            </div>
            <button
              onClick={() => {
                if (session?.accessCode) {
                  navigator.clipboard.writeText(session.accessCode);
                  alert('Access code copied to clipboard!');
                }
              }}
              disabled={!session?.accessCode}
              className={`mt-2 text-sm font-medium transition-colors ${
                session?.accessCode
                  ? isDark 
                    ? 'text-blue-400 hover:text-blue-300' 
                    : 'text-green-600 hover:text-green-800'
                  : 'text-gray-400 cursor-not-allowed'
              }`}
            >
              📋 Copy Code
            </button>
          </div>

          {/* Passcode */}
          <div className="text-center">
            <h4 className={`font-semibold mb-2 ${
              isDark ? 'text-gray-200' : 'text-gray-800'
            }`}>Passcode</h4>
            <div className={`border-2 rounded-lg p-4 ${
              isDark 
                ? 'bg-gray-900 border-orange-500' 
                : 'bg-white border-orange-300'
            }`}>
              {session?.passcode ? (
                <span className={`text-3xl font-mono font-bold ${
                  isDark ? 'text-orange-400' : 'text-orange-800'
                }`}>{session.passcode}</span>
              ) : (
                <span className={`text-xl ${
                  isDark ? 'text-gray-500' : 'text-gray-400'
                }`}>Loading...</span>
              )}
            </div>
            <button
              onClick={() => {
                if (session?.passcode) {
                  navigator.clipboard.writeText(session.passcode);
                  alert('Passcode copied to clipboard!');
                }
              }}
              disabled={!session?.passcode}
              className={`mt-2 text-sm font-medium transition-colors ${
                session?.passcode
                  ? isDark 
                    ? 'text-orange-400 hover:text-orange-300' 
                    : 'text-orange-600 hover:text-orange-800'
                  : 'text-gray-400 cursor-not-allowed'
              }`}
            >
              📋 Copy PIN
            </button>
          </div>

          {/* QR Code */}
          <div className="text-center">
            <h4 className={`font-semibold mb-2 ${
              isDark ? 'text-gray-200' : 'text-gray-800'
            }`}>QR Code</h4>
            <div className={`border-2 rounded-lg p-4 flex items-center justify-center ${
              isDark 
                ? 'bg-gray-900 border-purple-500' 
                : 'bg-white border-purple-300'
            }`}>
              {qrCodeDataUrl ? (
                <img 
                  src={qrCodeDataUrl} 
                  alt="Quiz QR Code" 
                  className="w-32 h-32 rounded-lg"
                />
              ) : (
                <div className="w-32 h-32 flex items-center justify-center text-gray-500">
                  <span className="text-2xl">⏳</span>
                </div>
              )}
            </div>
            <p className={`mt-2 text-xs ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>Students can scan to join</p>
          </div>

          {/* Quiz Details */}
          <div className="space-y-3">
            <h4 className={`font-semibold mb-3 ${
              isDark ? 'text-gray-200' : 'text-gray-800'
            }`}>Quiz Details</h4>
            <div className="flex justify-between">
              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Quiz:</span>
              <span className={`font-semibold ${
                isDark ? 'text-gray-200' : 'text-gray-800'
              }`}>{quiz.title}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Session ID:</span>
              <span className={`font-mono text-sm ${
                isDark ? 'text-gray-300' : 'text-gray-700'
              }`}>{session?.id}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Questions:</span>
              <span className={`font-semibold ${
                isDark ? 'text-gray-200' : 'text-gray-800'
              }`}>{quiz.questions.length}</span>
            </div>
            <div className="flex justify-between">
              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Duration:</span>
              <span className={`font-semibold ${
                isDark ? 'text-gray-200' : 'text-gray-800'
              }`}>{quiz.duration} min</span>
            </div>
            <div className="flex justify-between">
              <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Max Participants:</span>
              <span className={`font-semibold ${
                isDark ? 'text-gray-200' : 'text-gray-800'
              }`}>{sessionSettings.maxParticipants}</span>
            </div>
            {sessionSettings.hotspotMode && (
              <div className="flex justify-between">
                <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>Hotspot Radius:</span>
                <span className={`font-semibold ${
                  isDark ? 'text-gray-200' : 'text-gray-800'
                }`}>{sessionSettings.hotspotRadius}m</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Current Participants */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
          <span className="mr-2">👥</span>
          Waiting Participants ({participants.length})
        </h4>
        
        {participants.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No participants yet</p>
        ) : (
          <div className="space-y-2">
            {participants.map((participant, index) => (
              <div key={participant.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                    {index + 1}
                  </div>
                  <div>
                    <span className="font-medium text-gray-800">{participant.name || `Student ${index + 1}`}</span>
                    <p className="text-sm text-gray-500">Joined {new Date(participant.joinedAt).toLocaleTimeString()}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  participant.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                }`}>
                  {participant.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-center space-x-3">
        <button
          onClick={startSession}
          disabled={participants.length === 0}
          className="px-8 py-3 bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
        >
          🚀 Start Quiz
        </button>
      </div>
    </div>
  );

  const renderMonitoringStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <span className="text-white text-2xl">📊</span>
        </div>
        <h3 className="text-2xl font-bold text-gray-800 mb-2">Quiz in Progress</h3>
        <p className="text-gray-600">Monitor participants and session activity</p>
      </div>

      {/* Session Status */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-semibold text-orange-800">Session Status: ACTIVE</h4>
          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
            Running
          </span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-800">{participants.length}</div>
            <div className="text-sm text-orange-600">Participants</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-800">{session?.results?.length || 0}</div>
            <div className="text-sm text-orange-600">Completed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-800">{quiz.questions.length}</div>
            <div className="text-sm text-orange-600">Questions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-800">{quiz.duration}</div>
            <div className="text-sm text-orange-600">Minutes</div>
          </div>
        </div>
      </div>

      {/* Participants Progress */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-semibold text-gray-800 mb-4">Participants Progress</h4>
        
        {participants.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No active participants</p>
        ) : (
          <div className="space-y-3">
            {participants.map((participant, index) => {
              const result = session?.results?.find(r => r.userId === participant.userId);
              return (
                <div key={participant.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold mr-3">
                      {index + 1}
                    </div>
                    <div>
                      <span className="font-medium text-gray-800">{participant.name || `Student ${index + 1}`}</span>
                      <p className="text-sm text-gray-500">
                        {result ? `Completed - Score: ${result.score}%` : 'In Progress'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      result 
                        ? 'bg-green-100 text-green-800' 
                        : participant.status === 'active' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-gray-100 text-gray-600'
                    }`}>
                      {result ? 'Completed' : participant.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex justify-center space-x-3">
        <button
          onClick={endSession}
          className="px-8 py-3 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-xl font-semibold transition-all duration-300"
        >
          🛑 End Session
        </button>
        <button
          onClick={onClose}
          className="px-6 py-2 bg-gray-300 text-gray-700 rounded-xl font-medium hover:bg-gray-400 transition-colors duration-300"
        >
          Close Monitor
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto ${ 
        isDark ? 'bg-gray-800' : 'bg-white'
      }`}>
        <div className="p-8">
          {step === 'setup' && renderSetupStep()}
          {step === 'location' && renderLocationStep()}
          {step === 'active' && renderActiveStep()}
          {step === 'monitoring' && renderMonitoringStep()}
        </div>
      </div>
    </div>
  );
};

export default LiveSessionManager;