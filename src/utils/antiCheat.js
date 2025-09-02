// Anti-cheat security measures
import { sessionMonitor } from './liveQuizSession';

class AntiCheatSystem {
  constructor(sessionId, userId, onViolation) {
    this.sessionId = sessionId;
    this.userId = userId;
    this.onViolation = onViolation;
    this.isActive = false;
    this.violations = [];
    this.focusLostCount = 0;
    this.lastFocusTime = Date.now();
  }

  // Initialize all anti-cheat measures
  initialize() {
    if (this.isActive) return;
    
    this.isActive = true;
    this.setupTextSelectionPrevention();
    this.setupCopyPastePrevention();
    this.setupScreenshotPrevention();
    this.setupTabSwitchDetection();
    this.setupFullscreenMode();
    this.setupContextMenuBlocking();
    this.setupDevToolsDetection();
    this.setupVisibilityTracking();
    
    console.log('Anti-cheat system initialized');
  }

  // Disable all anti-cheat measures
  disable() {
    if (!this.isActive) return;
    
    this.isActive = false;
    this.removeEventListeners();
    this.exitFullscreen();
    
    console.log('Anti-cheat system disabled');
  }

  // Prevent text selection
  setupTextSelectionPrevention() {
    const style = document.createElement('style');
    style.innerHTML = `
      .no-select {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
        -webkit-tap-highlight-color: transparent !important;
      }
    `;
    document.head.appendChild(style);
    document.body.classList.add('no-select');

    // Prevent drag and drop
    document.addEventListener('dragstart', this.preventDefault);
    document.addEventListener('drop', this.preventDefault);
    document.addEventListener('selectstart', this.preventDefault);
  }

  // Prevent copy/paste operations
  setupCopyPastePrevention() {
    document.addEventListener('keydown', this.handleKeyDown);
    document.addEventListener('copy', this.preventDefault);
    document.addEventListener('cut', this.preventDefault);
    document.addEventListener('paste', this.preventDefault);
  }

  // Handle keyboard shortcuts
  handleKeyDown = (e) => {
    const forbiddenKeys = [
      { ctrl: true, key: 'c' }, // Copy
      { ctrl: true, key: 'v' }, // Paste
      { ctrl: true, key: 'x' }, // Cut
      { ctrl: true, key: 'a' }, // Select All
      { ctrl: true, key: 's' }, // Save
      { ctrl: true, key: 'p' }, // Print
      { ctrl: true, key: 'u' }, // View Source
      { ctrl: true, shift: true, key: 'i' }, // Dev Tools
      { ctrl: true, shift: true, key: 'j' }, // Console
      { ctrl: true, shift: true, key: 'k' }, // Console
      { key: 'F12' }, // Dev Tools
      { key: 'PrintScreen' }, // Screenshot
      { alt: true, key: 'Tab' }, // Alt+Tab
      { ctrl: true, key: 'Tab' }, // Ctrl+Tab
      { ctrl: true, key: 'w' }, // Close tab
      { ctrl: true, key: 't' }, // New tab
      { ctrl: true, key: 'n' }, // New window
      { ctrl: true, key: 'r' }, // Refresh
      { key: 'F5' }, // Refresh
    ];

    const isCtrl = e.ctrlKey || e.metaKey;
    const isAlt = e.altKey;
    const isShift = e.shiftKey;
    const key = e.key.toLowerCase();

    const isForbidden = forbiddenKeys.some(forbidden => {
      return (
        (!forbidden.ctrl || isCtrl) &&
        (!forbidden.alt || isAlt) &&
        (!forbidden.shift || isShift) &&
        forbidden.key.toLowerCase() === key
      );
    });

    if (isForbidden) {
      e.preventDefault();
      e.stopPropagation();
      this.recordViolation('keyboard_shortcut', {
        key: e.key,
        ctrlKey: e.ctrlKey,
        altKey: e.altKey,
        shiftKey: e.shiftKey
      });
      return false;
    }
  };

  // Prevent screenshots and screen recording
  setupScreenshotPrevention() {
    // Detect print screen
    document.addEventListener('keydown', (e) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        this.recordViolation('screenshot_attempt', { method: 'print_screen' });
      }
    });

    // Add watermark overlay to deter screenshots
    this.createWatermarkOverlay();
  }

  // Create watermark overlay
  createWatermarkOverlay() {
    const watermark = document.createElement('div');
    watermark.id = 'quiz-watermark';
    watermark.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 9999;
      background-image: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 100px,
        rgba(255,0,0,0.1) 100px,
        rgba(255,0,0,0.1) 120px
      );
      background-size: 200px 200px;
    `;
    
    // Add session and user info
    const info = document.createElement('div');
    info.style.cssText = `
      position: absolute;
      top: 20px;
      right: 20px;
      color: rgba(255,0,0,0.3);
      font-size: 12px;
      font-family: monospace;
      font-weight: bold;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
    `;
    info.textContent = `Session: ${this.sessionId} | User: ${this.userId} | ${new Date().toLocaleString()}`;
    
    watermark.appendChild(info);
    document.body.appendChild(watermark);
  }

  // Detect tab switching
  setupTabSwitchDetection() {
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    window.addEventListener('blur', this.handleWindowBlur);
    window.addEventListener('focus', this.handleWindowFocus);
  }

  handleVisibilityChange = () => {
    if (document.hidden) {
      this.focusLostCount++;
      this.recordViolation('tab_switch', {
        focusLostCount: this.focusLostCount,
        timeAway: Date.now() - this.lastFocusTime
      });
    } else {
      this.lastFocusTime = Date.now();
    }
  };

  handleWindowBlur = () => {
    this.recordViolation('window_blur', { timestamp: Date.now() });
  };

  handleWindowFocus = () => {
    this.lastFocusTime = Date.now();
  };

  // Force fullscreen mode
  setupFullscreenMode() {
    this.enterFullscreen();
    document.addEventListener('fullscreenchange', this.handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', this.handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', this.handleFullscreenChange);
  }

  enterFullscreen() {
    const element = document.documentElement;
    if (element.requestFullscreen) {
      element.requestFullscreen().catch(() => {
        this.recordViolation('fullscreen_denied', { reason: 'request_failed' });
      });
    } else if (element.webkitRequestFullscreen) {
      element.webkitRequestFullscreen();
    } else if (element.mozRequestFullScreen) {
      element.mozRequestFullScreen();
    } else if (element.msRequestFullscreen) {
      element.msRequestFullscreen();
    }
  }

  exitFullscreen() {
    if (document.exitFullscreen) {
      document.exitFullscreen().catch(console.error);
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    } else if (document.mozCancelFullScreen) {
      document.mozCancelFullScreen();
    } else if (document.msExitFullscreen) {
      document.msExitFullscreen();
    }
  }

  handleFullscreenChange = () => {
    const isFullscreen = !!(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );

    if (!isFullscreen && this.isActive) {
      this.recordViolation('fullscreen_exit', { timestamp: Date.now() });
      // Try to re-enter fullscreen after a delay
      setTimeout(() => {
        if (this.isActive) {
          this.enterFullscreen();
        }
      }, 1000);
    }
  };

  // Block right-click context menu
  setupContextMenuBlocking() {
    document.addEventListener('contextmenu', this.preventDefault);
  }

  // Detect developer tools
  setupDevToolsDetection() {
    let devtools = false;
    const threshold = 160;

    setInterval(() => {
      if (window.outerHeight - window.innerHeight > threshold ||
          window.outerWidth - window.innerWidth > threshold) {
        if (!devtools) {
          devtools = true;
          this.recordViolation('devtools_detected', { 
            outerHeight: window.outerHeight,
            innerHeight: window.innerHeight,
            outerWidth: window.outerWidth,
            innerWidth: window.innerWidth
          });
        }
      } else {
        devtools = false;
      }
    }, 500);
  }

  // Track page visibility
  setupVisibilityTracking() {
    let startTime = Date.now();
    
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        startTime = Date.now();
      } else {
        const timeAway = Date.now() - startTime;
        if (timeAway > 5000) { // More than 5 seconds away
          this.recordViolation('extended_absence', { duration: timeAway });
        }
      }
    });
  }

  // Prevent default behavior
  preventDefault = (e) => {
    e.preventDefault();
    e.stopPropagation();
    return false;
  };

  // Record security violation
  recordViolation(type, details) {
    const violation = {
      type,
      details,
      timestamp: Date.now(),
      severity: this.getViolationSeverity(type)
    };

    this.violations.push(violation);
    
    // Log to session monitor
    sessionMonitor.logSecurityViolation(this.sessionId, this.userId, violation);
    
    // Notify parent component
    if (this.onViolation) {
      this.onViolation(violation);
    }

    console.warn('Security violation detected:', violation);
  }

  // Get violation severity
  getViolationSeverity(type) {
    const severityMap = {
      'screenshot_attempt': 'high',
      'devtools_detected': 'high',
      'keyboard_shortcut': 'medium',
      'tab_switch': 'medium',
      'window_blur': 'low',
      'fullscreen_exit': 'medium',
      'extended_absence': 'high'
    };
    return severityMap[type] || 'low';
  }

  // Remove event listeners
  removeEventListeners() {
    document.removeEventListener('dragstart', this.preventDefault);
    document.removeEventListener('drop', this.preventDefault);
    document.removeEventListener('selectstart', this.preventDefault);
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('copy', this.preventDefault);
    document.removeEventListener('cut', this.preventDefault);
    document.removeEventListener('paste', this.preventDefault);
    document.removeEventListener('contextmenu', this.preventDefault);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    window.removeEventListener('blur', this.handleWindowBlur);
    window.removeEventListener('focus', this.handleWindowFocus);
    document.removeEventListener('fullscreenchange', this.handleFullscreenChange);
    document.removeEventListener('webkitfullscreenchange', this.handleFullscreenChange);
    document.removeEventListener('mozfullscreenchange', this.handleFullscreenChange);

    // Remove watermark
    const watermark = document.getElementById('quiz-watermark');
    if (watermark) {
      watermark.remove();
    }

    // Remove no-select class
    document.body.classList.remove('no-select');
  }

  // Get violation summary
  getViolationSummary() {
    const summary = {
      total: this.violations.length,
      high: this.violations.filter(v => v.severity === 'high').length,
      medium: this.violations.filter(v => v.severity === 'medium').length,
      low: this.violations.filter(v => v.severity === 'low').length,
      types: [...new Set(this.violations.map(v => v.type))]
    };
    return summary;
  }
}

export default AntiCheatSystem;