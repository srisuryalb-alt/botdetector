import io from 'socket.io-client';

class BehaviorTracker {
  constructor() {
    this.socket = null;
    this.sessionId = null;
    this.isTracking = false;
    this.mouseEvents = [];
    this.typingEvents = [];
    this.lastMousePosition = null;
    this.lastKeyTime = null;
    this.keyPressTimes = [];
    this.backspaceCount = 0;
    this.currentField = null;
  }

  initialize() {
    // Connect to backend
    this.socket = io();
    
    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('session-created', (data) => {
      this.sessionId = data.sessionId;
      console.log('Session created:', this.sessionId);
    });

    this.socket.on('analysis-result', (data) => {
      console.log('Analysis result received:', data);
      if (this.onAnalysisResult) {
        this.onAnalysisResult(data);
      }
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    // Start tracking immediately
    this.startTracking();
  }

  startTracking() {
    if (this.isTracking) return;
    
    this.isTracking = true;
    console.log('Behavior tracking started');

    // Mouse movement tracking
    this.mouseMoveHandler = this.handleMouseMove.bind(this);
    this.mouseClickHandler = this.handleMouseClick.bind(this);
    
    document.addEventListener('mousemove', this.mouseMoveHandler);
    document.addEventListener('click', this.mouseClickHandler);

    // Typing tracking
    this.keyDownHandler = this.handleKeyDown.bind(this);
    this.keyUpHandler = this.handleKeyUp.bind(this);
    
    document.addEventListener('keydown', this.keyDownHandler);
    document.addEventListener('keyup', this.keyUpHandler);

    // Field focus tracking
    this.focusHandler = this.handleFocus.bind(this);
    this.blurHandler = this.handleBlur.bind(this);
    
    document.addEventListener('focusin', this.focusHandler);
    document.addEventListener('focusout', this.blurHandler);
  }

  stopTracking() {
    if (!this.isTracking) return;
    
    this.isTracking = false;
    console.log('Behavior tracking stopped');

    // Remove event listeners
    if (this.mouseMoveHandler) {
      document.removeEventListener('mousemove', this.mouseMoveHandler);
      document.removeEventListener('click', this.mouseClickHandler);
    }
    
    if (this.keyDownHandler) {
      document.removeEventListener('keydown', this.keyDownHandler);
      document.removeEventListener('keyup', this.keyUpHandler);
    }
    
    if (this.focusHandler) {
      document.removeEventListener('focusin', this.focusHandler);
      document.removeEventListener('focusout', this.blurHandler);
    }
  }

  handleMouseMove(event) {
    if (!this.isTracking || !this.socket) return;

    const now = Date.now();
    const mouseData = {
      x: event.clientX,
      y: event.clientY,
      timestamp: now,
      eventType: 'move'
    };

    // Calculate speed and acceleration if we have previous position
    if (this.lastMousePosition) {
      const distance = Math.sqrt(
        Math.pow(event.clientX - this.lastMousePosition.x, 2) + 
        Math.pow(event.clientY - this.lastMousePosition.y, 2)
      );
      const timeDiff = now - this.lastMousePosition.timestamp;
      
      if (timeDiff > 0) {
        mouseData.speed = distance / timeDiff * 1000; // pixels per second
        
        if (this.lastMousePosition.speed !== undefined) {
          mouseData.acceleration = (mouseData.speed - this.lastMousePosition.speed) / timeDiff * 1000;
        }
      }
    }

    this.lastMousePosition = mouseData;
    this.mouseEvents.push(mouseData);

    // Send to server (throttled to avoid flooding)
    if (this.mouseEvents.length % 5 === 0) {
      this.socket.emit('mouse-movement', mouseData);
    }
  }

  handleMouseClick(event) {
    if (!this.isTracking || !this.socket) return;

    const clickData = {
      x: event.clientX,
      y: event.clientY,
      timestamp: Date.now(),
      eventType: 'click',
      target: event.target.tagName.toLowerCase()
    };

    this.mouseEvents.push(clickData);
    this.socket.emit('mouse-movement', clickData);
  }

  handleKeyDown(event) {
    if (!this.isTracking || !this.socket) return;

    const now = Date.now();
    const keyData = {
      key: event.key,
      timestamp: now,
      eventType: 'keydown',
      inputField: this.currentField || 'unknown'
    };

    // Track typing patterns
    if (this.lastKeyTime) {
      const keyDelay = now - this.lastKeyTime;
      this.keyPressTimes.push(keyDelay);
    }
    this.lastKeyTime = now;

    // Count backspace usage
    if (event.key === 'Backspace') {
      this.backspaceCount++;
    }

    this.typingEvents.push(keyData);
    this.socket.emit('typing-event', keyData);
  }

  handleKeyUp(event) {
    if (!this.isTracking || !this.socket) return;

    const keyData = {
      key: event.key,
      timestamp: Date.now(),
      eventType: 'keyup',
      inputField: this.currentField || 'unknown'
    };

    this.typingEvents.push(keyData);
    this.socket.emit('typing-event', keyData);
  }

  handleFocus(event) {
    const target = event.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      this.currentField = target.id || target.name || target.type;
    }
  }

  handleBlur(event) {
    const target = event.target;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      this.currentField = null;
    }
  }

  async submitLogin(credentials) {
    if (!this.socket) {
      throw new Error('Socket not connected');
    }

    return new Promise((resolve, reject) => {
      this.onAnalysisResult = (result) => {
        if (result.error) {
          reject(new Error(result.error));
        } else {
          resolve(result);
        }
        this.onAnalysisResult = null;
      };

      // Send final data before login
      if (this.lastMousePosition) {
        this.socket.emit('mouse-movement', this.lastMousePosition);
      }

      // Submit login for analysis
      this.socket.emit('login-submit', credentials);

      // Timeout after 10 seconds
      setTimeout(() => {
        if (this.onAnalysisResult) {
          reject(new Error('Analysis timeout'));
          this.onAnalysisResult = null;
        }
      }, 10000);
    });
  }

  getTypingStats() {
    if (this.keyPressTimes.length === 0) {
      return {
        averageKeyDelay: 0,
        typingSpeed: 0,
        backspaceFrequency: 0
      };
    }

    const averageKeyDelay = this.keyPressTimes.reduce((a, b) => a + b, 0) / this.keyPressTimes.length;
    const totalKeys = this.typingEvents.filter(e => e.eventType === 'keydown').length;
    const sessionDuration = this.keyPressTimes.reduce((a, b) => a + b, 0);
    const typingSpeed = sessionDuration > 0 ? (totalKeys / sessionDuration) * 60000 / 5 : 0; // WPM
    const backspaceFrequency = totalKeys > 0 ? this.backspaceCount / totalKeys : 0;

    return {
      averageKeyDelay,
      typingSpeed,
      backspaceFrequency
    };
  }

  getMouseStats() {
    if (this.mouseEvents.length === 0) {
      return {
        totalDistance: 0,
        averageSpeed: 0,
        maxSpeed: 0,
        movementPauses: 0
      };
    }

    let totalDistance = 0;
    let maxSpeed = 0;
    let movementPauses = 0;
    const speeds = [];

    for (let i = 1; i < this.mouseEvents.length; i++) {
      const prev = this.mouseEvents[i - 1];
      const curr = this.mouseEvents[i];
      
      // Calculate distance
      const distance = Math.sqrt(
        Math.pow(curr.x - prev.x, 2) + 
        Math.pow(curr.y - prev.y, 2)
      );
      totalDistance += distance;

      // Track speeds
      if (curr.speed !== undefined) {
        speeds.push(curr.speed);
        maxSpeed = Math.max(maxSpeed, curr.speed);
      }

      // Count pauses (gaps > 100ms)
      if (curr.timestamp - prev.timestamp > 100) {
        movementPauses++;
      }
    }

    const averageSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;

    return {
      totalDistance,
      averageSpeed,
      maxSpeed,
      movementPauses
    };
  }

  reset() {
    this.mouseEvents = [];
    this.typingEvents = [];
    this.lastMousePosition = null;
    this.lastKeyTime = null;
    this.keyPressTimes = [];
    this.backspaceCount = 0;
    this.currentField = null;
    console.log('Behavior tracking data reset');
  }

  cleanup() {
    this.stopTracking();
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.reset();
  }

  // Get real-time stats for UI display
  getRealTimeStats() {
    return {
      mouse: this.getMouseStats(),
      typing: this.getTypingStats(),
      sessionTime: Date.now() - (this.mouseEvents[0]?.timestamp || Date.now()),
      eventsCollected: {
        mouse: this.mouseEvents.length,
        typing: this.typingEvents.length
      }
    };
  }
}

const behaviorTracker = new BehaviorTracker();
export default behaviorTracker;
