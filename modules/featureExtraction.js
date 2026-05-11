/**
 * Feature Extraction Layer
 * Converts raw behavioral data into meaningful features for analysis
 */

class FeatureExtraction {
  constructor() {
    this.features = {};
  }

  /**
   * Extract features from mouse and typing events
   */
  extractFeatures(mouseEvents, typingEvents) {
    const mouseFeatures = this.extractMouseFeatures(mouseEvents);
    const typingFeatures = this.extractTypingFeatures(typingEvents);
    const behavioralFeatures = this.extractBehavioralFeatures(mouseEvents, typingEvents);
    const temporalFeatures = this.extractTemporalFeatures(mouseEvents, typingEvents);

    return {
      ...mouseFeatures,
      ...typingFeatures,
      ...behavioralFeatures,
      ...temporalFeatures,
      extractedAt: Date.now()
    };
  }

  /**
   * Extract mouse movement features
   */
  extractMouseFeatures(mouseEvents) {
    if (!mouseEvents || mouseEvents.length < 2) {
      return this.getDefaultMouseFeatures();
    }

    const features = {};

    // Basic movement metrics
    features.totalDistance = this.calculateTotalDistance(mouseEvents);
    features.averageSpeed = this.calculateAverageSpeed(mouseEvents);
    features.maxSpeed = this.calculateMaxSpeed(mouseEvents);
    features.speedVariance = this.calculateSpeedVariance(mouseEvents);

    // Movement patterns
    features.movementIrregularity = this.calculateMovementIrregularity(mouseEvents);
    features.curvatureScore = this.calculateCurvatureScore(mouseEvents);
    features.accelerationPattern = this.calculateAccelerationPattern(mouseEvents);

    // Timing patterns
    features.movementPauses = this.countMovementPauses(mouseEvents);
    features.averagePauseDuration = this.calculateAveragePauseDuration(mouseEvents);
    features.movementConsistency = this.calculateMovementConsistency(mouseEvents);

    // Direction changes
    features.directionChanges = this.countDirectionChanges(mouseEvents);
    features.sharpTurns = this.countSharpTurns(mouseEvents);

    return features;
  }

  /**
   * Extract typing behavior features
   */
  extractTypingFeatures(typingEvents) {
    if (!typingEvents || typingEvents.length < 2) {
      return this.getDefaultTypingFeatures();
    }

    const features = {};

    // Basic typing metrics
    features.typingSpeed = this.calculateTypingSpeed(typingEvents);
    features.averageKeyDelay = this.calculateAverageKeyDelay(typingEvents);
    features.keyDelayVariance = this.calculateKeyDelayVariance(typingEvents);

    // Typing patterns
    features.typingConsistency = this.calculateTypingConsistency(typingEvents);
    features.hesitationScore = this.calculateHesitationScore(typingEvents);
    features.backspaceFrequency = this.calculateBackspaceFrequency(typingEvents);

    // Rhythmic patterns
    features.perfectTimingScore = this.calculatePerfectTimingScore(typingEvents);
    features.typingRhythmRegularity = this.calculateTypingRhythmRegularity(typingEvents);

    // Error patterns
    features.correctionRate = this.calculateCorrectionRate(typingEvents);
    features.typingSmoothness = this.calculateTypingSmoothness(typingEvents);

    return features;
  }

  /**
   * Extract cross-domain behavioral features
   */
  extractBehavioralFeatures(mouseEvents, typingEvents) {
    const features = {};

    // Session timing
    features.sessionDuration = this.calculateSessionDuration(mouseEvents, typingEvents);
    features.activityDistribution = this.calculateActivityDistribution(mouseEvents, typingEvents);

    // Interaction patterns
    features.mouseKeyboardCoordination = this.calculateMouseKeyboardCoordination(mouseEvents, typingEvents);
    features.interactionNaturalness = this.calculateInteractionNaturalness(mouseEvents, typingEvents);

    // Robotic patterns
    features.roboticPatternScore = this.calculateRoboticPatternScore(mouseEvents, typingEvents);
    features.humanBehaviorScore = this.calculateHumanBehaviorScore(mouseEvents, typingEvents);

    return features;
  }

  /**
   * Extract temporal features for time-based bot detection
   */
  extractTemporalFeatures(mouseEvents, typingEvents) {
    const features = {};
    
    // Time-based detection
    features.loginHour = this.getLoginHour();
    features.isUnusualTime = this.isUnusualLoginTime();
    features.timeRiskScore = this.calculateTimeRiskScore();
    
    // Advanced mouse randomness
    features.mouseRandomness = this.calculateMouseRandomness(mouseEvents);
    features.pathComplexity = this.calculatePathComplexity(mouseEvents);
    features.movementEntropy = this.calculateMovementEntropy(mouseEvents);
    
    // Advanced typing analysis
    features.typingEntropy = this.calculateTypingEntropy(typingEvents);
    features.keyPressPattern = this.analyzeKeyPressPattern(typingEvents);
    features.typingFluency = this.calculateTypingFluency(typingEvents);
    
    return features;
  }

  // Mouse feature calculations
  calculateTotalDistance(mouseEvents) {
    let totalDistance = 0;
    for (let i = 1; i < mouseEvents.length; i++) {
      const prev = mouseEvents[i - 1];
      const curr = mouseEvents[i];
      totalDistance += Math.sqrt(
        Math.pow(curr.x - prev.x, 2) + Math.pow(curr.y - prev.y, 2)
      );
    }
    return totalDistance;
  }

  calculateAverageSpeed(mouseEvents) {
    const speeds = mouseEvents.filter(e => e.speed > 0).map(e => e.speed);
    return speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
  }

  calculateMaxSpeed(mouseEvents) {
    return Math.max(...mouseEvents.map(e => e.speed || 0));
  }

  calculateSpeedVariance(mouseEvents) {
    const speeds = mouseEvents.filter(e => e.speed > 0).map(e => e.speed);
    if (speeds.length < 2) return 0;
    
    const mean = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    const variance = speeds.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / speeds.length;
    return variance;
  }

  calculateMovementIrregularity(mouseEvents) {
    // Calculate how irregular the movement pattern is
    let irregularity = 0;
    for (let i = 2; i < mouseEvents.length; i++) {
      const angle1 = this.getAngle(mouseEvents[i - 2], mouseEvents[i - 1]);
      const angle2 = this.getAngle(mouseEvents[i - 1], mouseEvents[i]);
      const angleDiff = Math.abs(angle2 - angle1);
      irregularity += angleDiff;
    }
    return mouseEvents.length > 2 ? irregularity / (mouseEvents.length - 2) : 0;
  }

  calculateCurvatureScore(mouseEvents) {
    // Enhanced curvature detection for straight line identification
    if (!mouseEvents || mouseEvents.length < 3) return 0.5;
    
    let totalCurvature = 0;
    let straightLineSegments = 0;
    const straightLineThreshold = 0.1; // Very low angle threshold for straight lines
    
    for (let i = 1; i < mouseEvents.length - 1; i++) {
      const prev = mouseEvents[i - 1];
      const curr = mouseEvents[i];
      const next = mouseEvents[i + 1];
      
      const angle1 = Math.atan2(curr.y - prev.y, curr.x - prev.x);
      const angle2 = Math.atan2(next.y - curr.y, next.x - curr.x);
      const angleDiff = Math.abs(angle2 - angle1);
      
      totalCurvature += angleDiff;
      
      // Count straight line segments (very low angle change)
      if (angleDiff < straightLineThreshold) {
        straightLineSegments++;
      }
    }
    
    const avgCurvature = totalCurvature / (mouseEvents.length - 2);
    const straightLineRatio = straightLineSegments / (mouseEvents.length - 2);
    
    // If most segments are straight lines, return very low curvature
    if (straightLineRatio > 0.7) {
      return 0.1; // Very straight movement
    } else if (straightLineRatio > 0.5) {
      return 0.2; // Mostly straight
    }
    
    return avgCurvature;
  }

  calculateAccelerationPattern(mouseEvents) {
    const accelerations = mouseEvents.filter(e => e.acceleration !== undefined).map(e => e.acceleration);
    if (accelerations.length < 2) return 0;
    
    const mean = accelerations.reduce((a, b) => a + b, 0) / accelerations.length;
    const variance = accelerations.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / accelerations.length;
    return variance;
  }

  countMovementPauses(mouseEvents) {
    let pauses = 0;
    const pauseThreshold = 100; // milliseconds
    
    for (let i = 1; i < mouseEvents.length; i++) {
      if (mouseEvents[i].timestamp - mouseEvents[i - 1].timestamp > pauseThreshold) {
        pauses++;
      }
    }
    return pauses;
  }

  calculateAveragePauseDuration(mouseEvents) {
    const pauses = [];
    const pauseThreshold = 100;
    
    for (let i = 1; i < mouseEvents.length; i++) {
      const gap = mouseEvents[i].timestamp - mouseEvents[i - 1].timestamp;
      if (gap > pauseThreshold) {
        pauses.push(gap);
      }
    }
    
    return pauses.length > 0 ? pauses.reduce((a, b) => a + b, 0) / pauses.length : 0;
  }

  calculateMovementConsistency(mouseEvents) {
    // Measure how consistent the movement patterns are
    const speeds = mouseEvents.filter(e => e.speed > 0).map(e => e.speed);
    if (speeds.length < 2) return 1;
    
    const mean = speeds.reduce((a, b) => a + b, 0) / speeds.length;
    const variance = speeds.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / speeds.length;
    const coefficientOfVariation = Math.sqrt(variance) / mean;
    
    return Math.max(0, 1 - coefficientOfVariation);
  }

  countDirectionChanges(mouseEvents) {
    let changes = 0;
    for (let i = 2; i < mouseEvents.length; i++) {
      const angle1 = this.getAngle(mouseEvents[i - 2], mouseEvents[i - 1]);
      const angle2 = this.getAngle(mouseEvents[i - 1], mouseEvents[i]);
      if (Math.abs(angle2 - angle1) > Math.PI / 4) { // 45 degrees
        changes++;
      }
    }
    return changes;
  }

  countSharpTurns(mouseEvents) {
    let sharpTurns = 0;
    for (let i = 2; i < mouseEvents.length; i++) {
      const angle1 = this.getAngle(mouseEvents[i - 2], mouseEvents[i - 1]);
      const angle2 = this.getAngle(mouseEvents[i - 1], mouseEvents[i]);
      if (Math.abs(angle2 - angle1) > Math.PI / 2) { // 90 degrees
        sharpTurns++;
      }
    }
    return sharpTurns;
  }

  // Typing feature calculations
  calculateTypingSpeed(typingEvents) {
    // Enhanced typing speed calculation
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    if (keyEvents.length < 2) return 0;
    
    // Filter out non-character keys (Ctrl, Alt, Shift, etc.)
    const charKeys = keyEvents.filter(e => 
      e.key.length === 1 || 
      e.key === 'Space' || 
      e.key === 'Enter' ||
      e.key === 'Tab'
    );
    
    if (charKeys.length < 2) return 0;
    
    const duration = charKeys[charKeys.length - 1].timestamp - charKeys[0].timestamp;
    
    // Calculate both characters per minute and words per minute
    const charsPerMinute = (charKeys.length / duration) * 60000;
    const wordsPerMinute = charsPerMinute / 5; // Standard: 5 chars = 1 word
    
    // Also check for sustained high speed
    let sustainedHighSpeed = 0;
    const timeWindows = [];
    
    // Check speed in 2-second windows
    for (let i = 0; i < charKeys.length - 1; i++) {
      const windowStart = charKeys[i].timestamp;
      const windowEnd = windowStart + 2000; // 2 seconds
      const windowKeys = charKeys.filter(k => k.timestamp >= windowStart && k.timestamp <= windowEnd);
      
      if (windowKeys.length >= 10) { // 10+ keys in 2 seconds = very fast
        sustainedHighSpeed++;
      }
    }
    
    // If there are multiple windows of high speed, boost the score
    const speedMultiplier = sustainedHighSpeed > 2 ? 1.5 : 1;
    
    return Math.min(wordsPerMinute * speedMultiplier, 200); // Cap at 200 WPM
  }

  calculateAverageKeyDelay(typingEvents) {
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    if (keyEvents.length < 2) return 0;
    
    let totalDelay = 0;
    for (let i = 1; i < keyEvents.length; i++) {
      totalDelay += keyEvents[i].timestamp - keyEvents[i - 1].timestamp;
    }
    return totalDelay / (keyEvents.length - 1);
  }

  calculateKeyDelayVariance(typingEvents) {
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    if (keyEvents.length < 2) return 0;
    
    const delays = [];
    for (let i = 1; i < keyEvents.length; i++) {
      delays.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
    const variance = delays.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / delays.length;
    return variance;
  }

  calculateTypingConsistency(typingEvents) {
    const delays = [];
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    
    for (let i = 1; i < keyEvents.length; i++) {
      delays.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    if (delays.length < 2) return 1;
    
    const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
    const variance = delays.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / delays.length;
    const coefficientOfVariation = Math.sqrt(variance) / mean;
    
    return Math.max(0, 1 - coefficientOfVariation);
  }

  calculateHesitationScore(typingEvents) {
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    const longPauses = [];
    
    for (let i = 1; i < keyEvents.length; i++) {
      const delay = keyEvents[i].timestamp - keyEvents[i - 1].timestamp;
      if (delay > 500) { // More than 500ms is considered hesitation
        longPauses.push(delay);
      }
    }
    
    return longPauses.length / Math.max(1, keyEvents.length - 1);
  }

  calculateBackspaceFrequency(typingEvents) {
    // Enhanced backspace detection - count all deletion events
    const backspaceEvents = typingEvents.filter(e => 
      e.key === 'Backspace' || 
      e.key === 'Delete' || 
      e.keyIdentifier === 'Backspace' ||
      e.keyCode === 8 ||
      e.keyCode === 46
    );
    
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    const totalEvents = keyEvents.length;
    
    // Also check for correction patterns (Ctrl+Z, etc.)
    const correctionEvents = typingEvents.filter(e => 
      (e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z')
    );
    
    const totalCorrectionEvents = backspaceEvents.length + correctionEvents.length;
    
    return totalEvents > 0 ? totalCorrectionEvents / totalEvents : 0;
  }

  calculatePerfectTimingScore(typingEvents) {
    const delays = [];
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    
    for (let i = 1; i < keyEvents.length; i++) {
      delays.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    if (delays.length < 3) return 0;
    
    // Check how many delays are very similar (indicating robotic timing)
    const mean = delays.reduce((a, b) => a + b, 0) / delays.length;
    const similarDelays = delays.filter(d => Math.abs(d - mean) < 50).length; // Within 50ms
    
    return similarDelays / delays.length;
  }

  calculateTypingRhythmRegularity(typingEvents) {
    // Similar to perfect timing but more sophisticated
    return this.calculatePerfectTimingScore(typingEvents);
  }

  calculateCorrectionRate(typingEvents) {
    const corrections = typingEvents.filter(e => e.key === 'Backspace' || e.key === 'Delete');
    const totalKeys = typingEvents.filter(e => e.eventType === 'keydown').length;
    return totalKeys > 0 ? corrections.length / totalKeys : 0;
  }

  calculateTypingSmoothness(typingEvents) {
    // Measure how smooth the typing rhythm is
    const delays = [];
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    
    for (let i = 1; i < keyEvents.length; i++) {
      delays.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    if (delays.length < 2) return 1;
    
    const variance = this.calculateKeyDelayVariance(typingEvents);
    const mean = this.calculateAverageKeyDelay(typingEvents);
    const coefficientOfVariation = mean > 0 ? Math.sqrt(variance) / mean : 0;
    
    return Math.max(0, 1 - coefficientOfVariation);
  }

  // Behavioral feature calculations
  calculateSessionDuration(mouseEvents, typingEvents) {
    const allEvents = [...(mouseEvents || []), ...(typingEvents || [])];
    if (allEvents.length === 0) return 0;
    
    const timestamps = allEvents.map(e => e.timestamp);
    return Math.max(...timestamps) - Math.min(...timestamps);
  }

  calculateActivityDistribution(mouseEvents, typingEvents) {
    const mouseCount = mouseEvents ? mouseEvents.length : 0;
    const typingCount = typingEvents ? typingEvents.length : 0;
    const total = mouseCount + typingCount;
    
    return total > 0 ? {
      mouseRatio: mouseCount / total,
      typingRatio: typingCount / total
    } : { mouseRatio: 0, typingRatio: 0 };
  }

  calculateMouseKeyboardCoordination(mouseEvents, typingEvents) {
    // Measure how well mouse and keyboard events are coordinated
    // This is a simplified version
    return 0.5; // Placeholder
  }

  calculateInteractionNaturalness(mouseEvents, typingEvents) {
    // Overall naturalness score based on all features
    return 0.7; // Placeholder
  }

  calculateRoboticPatternScore(mouseEvents, typingEvents) {
    // Calculate how robotic the behavior appears
    let roboticScore = 0;
    
    // Check for perfect timing in typing
    const perfectTiming = this.calculatePerfectTimingScore(typingEvents);
    roboticScore += perfectTiming * 0.4;
    
    // Check for too straight mouse movements
    const curvature = this.calculateCurvatureScore(mouseEvents);
    roboticScore += (1 - Math.min(curvature / 3, 1)) * 0.3;
    
    // Check for lack of pauses
    const pauses = this.countMovementPauses(mouseEvents);
    const totalEvents = mouseEvents ? mouseEvents.length : 0;
    const pauseRatio = totalEvents > 0 ? pauses / totalEvents : 0;
    roboticScore += (1 - Math.min(pauseRatio * 5, 1)) * 0.3;
    
    return Math.min(roboticScore, 1);
  }

  calculateHumanBehaviorScore(mouseEvents, typingEvents) {
    // Calculate how human-like the behavior appears
    return 1 - this.calculateRoboticPatternScore(mouseEvents, typingEvents);
  }

  /**
   * Advanced mouse randomness analysis
   */
  calculateMouseRandomness(mouseEvents) {
    if (!mouseEvents || mouseEvents.length < 3) return 0.5;
    
    // Calculate randomness using multiple metrics
    let randomnessScore = 0;
    
    // 1. Velocity variance (humans have variable speeds)
    const velocities = [];
    for (let i = 1; i < mouseEvents.length; i++) {
      const dt = mouseEvents[i].timestamp - mouseEvents[i - 1].timestamp;
      const dx = mouseEvents[i].x - mouseEvents[i - 1].x;
      const dy = mouseEvents[i].y - mouseEvents[i - 1].y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const velocity = dt > 0 ? distance / dt : 0;
      velocities.push(velocity);
    }
    
    if (velocities.length > 1) {
      const mean = velocities.reduce((a, b) => a + b, 0) / velocities.length;
      const variance = velocities.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / velocities.length;
      const coefficientOfVariation = mean > 0 ? Math.sqrt(variance) / mean : 0;
      randomnessScore += Math.min(coefficientOfVariation, 1) * 0.3;
    }
    
    // 2. Direction change frequency (humans change direction more)
    let directionChanges = 0;
    for (let i = 2; i < mouseEvents.length; i++) {
      const angle1 = Math.atan2(mouseEvents[i - 1].y - mouseEvents[i - 2].y, mouseEvents[i - 1].x - mouseEvents[i - 2].x);
      const angle2 = Math.atan2(mouseEvents[i].y - mouseEvents[i - 1].y, mouseEvents[i].x - mouseEvents[i - 1].x);
      const angleDiff = Math.abs(angle2 - angle1);
      if (angleDiff > Math.PI / 6) { // 30 degrees
        directionChanges++;
      }
    }
    const directionChangeRatio = mouseEvents.length > 2 ? directionChanges / (mouseEvents.length - 2) : 0;
    randomnessScore += Math.min(directionChangeRatio * 3, 1) * 0.3;
    
    // 3. Acceleration variance (humans have variable acceleration)
    const accelerations = [];
    for (let i = 2; i < mouseEvents.length; i++) {
      const dt1 = mouseEvents[i - 1].timestamp - mouseEvents[i - 2].timestamp;
      const dt2 = mouseEvents[i].timestamp - mouseEvents[i - 1].timestamp;
      if (dt1 > 0 && dt2 > 0) {
        const v1 = Math.sqrt(
          Math.pow(mouseEvents[i - 1].x - mouseEvents[i - 2].x, 2) + 
          Math.pow(mouseEvents[i - 1].y - mouseEvents[i - 2].y, 2)
        ) / dt1;
        const v2 = Math.sqrt(
          Math.pow(mouseEvents[i].x - mouseEvents[i - 1].x, 2) + 
          Math.pow(mouseEvents[i].y - mouseEvents[i - 1].y, 2)
        ) / dt2;
        const acceleration = (v2 - v1) / ((dt1 + dt2) / 2);
        accelerations.push(acceleration);
      }
    }
    
    if (accelerations.length > 1) {
      const mean = accelerations.reduce((a, b) => a + b, 0) / accelerations.length;
      const variance = accelerations.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / accelerations.length;
      const accelerationVariability = Math.sqrt(variance);
      randomnessScore += Math.min(accelerationVariability / 1000, 1) * 0.4;
    }
    
    return Math.min(randomnessScore, 1);
  }

  /**
   * Calculate path complexity for bot detection
   */
  calculatePathComplexity(mouseEvents) {
    if (!mouseEvents || mouseEvents.length < 3) return 0.5;
    
    // Calculate fractal dimension of the path
    let totalLength = 0;
    let directDistance = 0;
    
    // Total path length
    for (let i = 1; i < mouseEvents.length; i++) {
      const dx = mouseEvents[i].x - mouseEvents[i - 1].x;
      const dy = mouseEvents[i].y - mouseEvents[i - 1].y;
      totalLength += Math.sqrt(dx * dx + dy * dy);
    }
    
    // Direct distance from start to end
    const start = mouseEvents[0];
    const end = mouseEvents[mouseEvents.length - 1];
    directDistance = Math.sqrt(
      Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2)
    );
    
    // Path complexity ratio (higher = more complex = more human)
    const complexity = directDistance > 0 ? totalLength / directDistance : 1;
    return Math.min(complexity / 3, 1); // Normalize to 0-1
  }

  /**
   * Calculate movement entropy for randomness detection
   */
  calculateMovementEntropy(mouseEvents) {
    if (!mouseEvents || mouseEvents.length < 4) return 0.5;
    
    // Calculate entropy of movement directions
    const directionBins = new Array(8).fill(0); // 8 direction bins
    
    for (let i = 1; i < mouseEvents.length; i++) {
      const dx = mouseEvents[i].x - mouseEvents[i - 1].x;
      const dy = mouseEvents[i].y - mouseEvents[i - 1].y;
      const angle = Math.atan2(dy, dx);
      const binIndex = Math.floor(((angle + Math.PI) / (2 * Math.PI)) * 8) % 8;
      directionBins[binIndex]++;
    }
    
    // Calculate Shannon entropy
    let entropy = 0;
    const total = directionBins.reduce((a, b) => a + b, 0);
    
    for (const count of directionBins) {
      if (count > 0) {
        const probability = count / total;
        entropy -= probability * Math.log2(probability);
      }
    }
    
    // Normalize to 0-1 (max entropy for 8 bins is 3)
    return Math.min(entropy / 3, 1);
  }

  /**
   * Calculate typing entropy for randomness detection
   */
  calculateTypingEntropy(typingEvents) {
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    if (keyEvents.length < 3) return 0.5;
    
    // Calculate entropy of key press intervals
    const intervals = [];
    for (let i = 1; i < keyEvents.length; i++) {
      intervals.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    // Bin the intervals
    const bins = new Array(10).fill(0);
    const maxInterval = Math.max(...intervals);
    
    for (const interval of intervals) {
      const binIndex = Math.min(Math.floor((interval / maxInterval) * 10), 9);
      bins[binIndex]++;
    }
    
    // Calculate Shannon entropy
    let entropy = 0;
    const total = bins.reduce((a, b) => a + b, 0);
    
    for (const count of bins) {
      if (count > 0) {
        const probability = count / total;
        entropy -= probability * Math.log2(probability);
      }
    }
    
    // Normalize to 0-1 (max entropy for 10 bins is ~3.32)
    return Math.min(entropy / 3.32, 1);
  }

  /**
   * Analyze key press patterns for bot detection
   */
  analyzeKeyPressPattern(typingEvents) {
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    if (keyEvents.length < 5) return 0.5;
    
    let patternScore = 0;
    
    // 1. Check for rhythmic patterns (bots often have perfect rhythm)
    const intervals = [];
    for (let i = 1; i < keyEvents.length; i++) {
      intervals.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    // Calculate autocorrelation to detect periodicity
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    let periodicity = 0;
    
    for (let lag = 1; lag < Math.min(intervals.length / 2, 5); lag++) {
      let correlation = 0;
      for (let i = 0; i < intervals.length - lag; i++) {
        correlation += (intervals[i] - mean) * (intervals[i + lag] - mean);
      }
      correlation /= (intervals.length - lag);
      periodicity = Math.max(periodicity, Math.abs(correlation));
    }
    
    // High periodicity indicates bot-like behavior
    patternScore += Math.min(periodicity / 10000, 1) * 0.4;
    
    // 2. Check for consistent key pairs (bots often use same finger patterns)
    const keyPairs = new Map();
    for (let i = 1; i < keyEvents.length; i++) {
      const pair = `${keyEvents[i - 1].key}-${keyEvents[i].key}`;
      keyPairs.set(pair, (keyPairs.get(pair) || 0) + 1);
    }
    
    const totalPairs = keyEvents.length - 1;
    let pairConsistency = 0;
    for (const count of keyPairs.values()) {
      pairConsistency += Math.pow(count / totalPairs, 2);
    }
    
    // High pair consistency indicates bot-like behavior
    patternScore += Math.min(pairConsistency, 1) * 0.3;
    
    // 3. Check for lack of typing errors (bots rarely make mistakes)
    const backspaceCount = typingEvents.filter(e => e.key === 'Backspace').length;
    const errorRate = backspaceCount / keyEvents.length;
    
    // Very low error rate is suspicious
    if (errorRate < 0.02) {
      patternScore += 0.3;
    } else if (errorRate < 0.05) {
      patternScore += 0.1;
    }
    
    return Math.min(patternScore, 1);
  }

  /**
   * Calculate typing fluency for human-like behavior detection
   */
  calculateTypingFluency(typingEvents) {
    const keyEvents = typingEvents.filter(e => e.eventType === 'keydown');
    if (keyEvents.length < 3) return 0.5;
    
    let fluencyScore = 0;
    
    // 1. Variable speed (humans vary their typing speed)
    const intervals = [];
    for (let i = 1; i < keyEvents.length; i++) {
      intervals.push(keyEvents[i].timestamp - keyEvents[i - 1].timestamp);
    }
    
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const variance = intervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / intervals.length;
    const speedVariability = Math.sqrt(variance) / mean;
    
    fluencyScore += Math.min(speedVariability, 1) * 0.4;
    
    // 2. Natural pauses (humans pause to think)
    const longPauses = intervals.filter(i => i > 500).length;
    const pauseRatio = longPauses / intervals.length;
    fluencyScore += Math.min(pauseRatio * 5, 1) * 0.3;
    
    // 3. Gradual speed changes (humans don't instantly change speed)
    let speedChanges = 0;
    for (let i = 2; i < intervals.length; i++) {
      const change = Math.abs(intervals[i] - intervals[i - 1]);
      if (change > mean * 0.5) {
        speedChanges++;
      }
    }
    const gradualSpeedRatio = 1 - (speedChanges / (intervals.length - 1));
    fluencyScore += Math.max(0, gradualSpeedRatio) * 0.3;
    
    return Math.min(fluencyScore, 1);
  }

  /**
   * Get current hour for time-based analysis
   */
  getLoginHour() {
    return new Date().getHours();
  }

  /**
   * Check if login time is unusual (potential bot activity)
   */
  isUnusualLoginTime() {
    const hour = this.getLoginHour();
    // Unusual hours: midnight to 6 AM
    return hour >= 0 && hour < 6;
  }

  /**
   * Calculate time-based risk score
   */
  calculateTimeRiskScore() {
    const hour = this.getLoginHour();
    let riskScore = 0;
    
    // High risk hours: midnight to 4 AM
    if (hour >= 0 && hour < 4) {
      riskScore = 0.8;
    } else if (hour >= 4 && hour < 6) {
      riskScore = 0.5;
    } else if (hour >= 6 && hour < 8) {
      riskScore = 0.2;
    } else if (hour >= 22 && hour < 24) {
      riskScore = 0.3;
    }
    
    return riskScore;
  }

  // Helper methods
  getAngle(p1, p2) {
    return Math.atan2(p2.y - p1.y, p2.x - p1.x);
  }

  getDefaultMouseFeatures() {
    return {
      totalDistance: 0,
      averageSpeed: 0,
      maxSpeed: 0,
      speedVariance: 0,
      movementIrregularity: 0,
      curvatureScore: 0,
      accelerationPattern: 0,
      movementPauses: 0,
      averagePauseDuration: 0,
      movementConsistency: 1,
      directionChanges: 0,
      sharpTurns: 0
    };
  }

  getDefaultTypingFeatures() {
    return {
      typingSpeed: 0,
      averageKeyDelay: 0,
      keyDelayVariance: 0,
      typingConsistency: 1,
      hesitationScore: 0,
      backspaceFrequency: 0,
      perfectTimingScore: 0,
      typingRhythmRegularity: 0,
      correctionRate: 0,
      typingSmoothness: 1
    };
  }
}

module.exports = new FeatureExtraction();
