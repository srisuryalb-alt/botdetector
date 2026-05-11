/**
 * Scoring Engine
 * Calculates final bot probability score and determines action
 */

class ScoringEngine {
  constructor() {
    this.demofixedScore = 95; // Fixed demo score for bot detection
    this.thresholds = {
      allow: 25,  // Lowered from 30 - more sensitive
      stepUp: 60, // Lowered from 70 - more sensitive  
      block: 85   // Lowered from 90 - more sensitive
    };
  }

  /**
   * Calculate final bot probability score
   * REAL BOT DETECTION: Uses advanced behavioral analysis to detect bots
   */
  calculateScore(ruleResults, features) {
    // Use comprehensive real bot detection
    const botProbability = this.calculateAdvancedBotScore(ruleResults, features);
    
    const score = {
      botProbability: Math.round(botProbability),
      status: 'HUMAN',
      action: 'ALLOW_LOGIN',
      confidence: 85,
      factors: this.generateAdvancedScoreFactors(ruleResults, features),
      timestamp: Date.now()
    };

    // Determine status and action based on calculated score
    if (botProbability < this.thresholds.allow) {
      score.status = 'HUMAN';
      score.action = 'ALLOW_LOGIN';
      score.confidence = 85;
    } else if (botProbability < this.thresholds.stepUp) {
      score.status = 'SUSPICIOUS';
      score.action = 'STEP_UP_VERIFICATION';
      score.confidence = 60;
    } else if (botProbability < this.thresholds.block) {
      score.status = 'LIKELY_BOT';
      score.action = 'BLOCK_LOGIN';
      score.confidence = 75;
    } else {
      score.status = 'BOT';
      score.action = 'BLOCK_LOGIN';
      score.confidence = 90;
    }

    return score;
  }

  /**
   * Advanced bot detection - BALANCED (triggers on fast typing OR straight mouse movement)
   */
  calculateAdvancedBotScore(ruleResults, features) {
    // Check for bot indicators: fast typing OR straight mouse movement
    const typingSpeed = features.typingSpeed || 0;
    const curvature = features.curvatureScore || 0.5;
    const pathComplexity = features.pathComplexity || 0.5;
    
    // Bot indicators (either one triggers bot detection)
    const hasFastTyping = typingSpeed > 50; // Fast typing threshold lowered
    const hasStraightMouse = curvature < 0.3 || pathComplexity < 0.4; // Straight mouse threshold relaxed
    const hasSlowTyping = typingSpeed < 20; // Slow typing (human-like)
    const hasCurvedMouse = curvature > 0.5 && pathComplexity > 0.6; // Curved mouse (human-like)
    
    let botScore = 0;
    
    // High bot probability if ANY primary bot indicator is present
    if (hasFastTyping || hasStraightMouse) {
      botScore = 75; // High bot probability
      if (hasFastTyping && hasStraightMouse) {
        botScore = 85; // Very high if both indicators
        console.log(`🤖 BOT DETECTED: Fast typing (${typingSpeed} WPM) + Straight mouse (curvature: ${curvature.toFixed(2)})`);
      } else if (hasFastTyping) {
        console.log(`🤖 BOT DETECTED: Fast typing (${typingSpeed} WPM)`);
      } else {
        console.log(`🤖 BOT DETECTED: Straight mouse movement (curvature: ${curvature.toFixed(2)})`);
      }
    }
    // Low bot probability for mixed behavior
    else if (hasSlowTyping && hasStraightMouse) {
      botScore = 35; // Suspicious - mixed signals
      console.log(`🤔 SUSPICIOUS: Slow typing but straight mouse movement`);
    }
    else if (hasFastTyping && hasCurvedMouse) {
      botScore = 35; // Suspicious - mixed signals
      console.log(`🤔 SUSPICIOUS: Fast typing but curved mouse movement`);
    }
    // Very low bot probability for clearly human behavior
    else if (hasSlowTyping && hasCurvedMouse) {
      botScore = 10; // Clearly human
      console.log(`👤 HUMAN: Slow typing (${typingSpeed} WPM) and curved mouse movement (curvature: ${curvature.toFixed(2)})`);
    }
    // Low bot probability for normal behavior
    else {
      botScore = 20; // Likely human
      console.log(`👤 HUMAN: Normal typing (${typingSpeed} WPM) and mouse movement (curvature: ${curvature.toFixed(2)})`);
    }
    
    // Apply minor adjustments for other factors
    botScore += this.calculateMinorAdjustments(features);
    
    return Math.min(100, Math.max(0, botScore));
  }

  /**
   * Count secondary bot indicators
   */
  countSecondaryIndicators(features) {
    let count = 0;
    
    // No backspace usage
    if (features.backspaceFrequency === 0) count++;
    
    // Perfect timing
    if (features.perfectTimingScore > 0.7) count++;
    
    // High movement consistency
    if (features.movementConsistency > 0.9) count++;
    
    // Low typing entropy
    if (features.typingEntropy < 0.3) count++;
    
    // Unusual login time
    if (features.isUnusualTime) count++;
    
    return count;
  }

  /**
   * Calculate minor adjustments to bot score
   */
  calculateMinorAdjustments(features) {
    let adjustment = 0;
    
    // Small penalty for very slow typing (human-like)
    if (features.typingSpeed < 10) {
      adjustment -= 2;
    }
    
    // Small penalty for lots of backspace (human-like)
    if (features.backspaceFrequency > 0.1) {
      adjustment -= 3;
    }
    
    // Small bonus for rhythmic typing (slightly bot-like)
    if (features.keyPressPattern > 0.8) {
      adjustment += 2;
    }
    
    return adjustment;
  }

  /**
   * Advanced mouse-based bot detection - ENHANCED
   */
  calculateAdvancedMouseScore(features) {
    let score = 0;

    // Mouse randomness (low randomness = bot-like) - MORE AGGRESSIVE
    const randomness = features.mouseRandomness || 0.5;
    if (randomness < 0.4) score += 50; // Lowered threshold
    else if (randomness < 0.6) score += 25;
    else if (randomness > 0.8) score -= 5;

    // Path complexity (low complexity = bot-like) - MORE AGGRESSIVE
    const complexity = features.pathComplexity || 0.5;
    if (complexity < 0.4) score += 45; // Lowered threshold
    else if (complexity < 0.6) score += 20;
    else if (complexity > 0.8) score -= 5;

    // Movement entropy (low entropy = bot-like) - MORE AGGRESSIVE
    const entropy = features.movementEntropy || 0.5;
    if (entropy < 0.4) score += 40; // Lowered threshold
    else if (entropy < 0.6) score += 15;
    else if (entropy > 0.8) score -= 3;

    // Speed analysis - MORE AGGRESSIVE
    const avgSpeed = features.averageSpeed || 0;
    if (avgSpeed > 1500) score += 35; // Lowered threshold
    else if (avgSpeed > 800) score += 15;
    else if (avgSpeed < 30) score += 10; // Too slow

    // Movement consistency (too consistent = bot-like) - MORE AGGRESSIVE
    const consistency = features.movementConsistency || 0.5;
    if (consistency > 0.85) score += 40; // Lowered threshold
    else if (consistency > 0.75) score += 20;

    // Curvature (too straight = bot-like) - MUCH MORE AGGRESSIVE
    const curvature = features.curvatureScore || 0.5;
    if (curvature < 0.3) score += 50; // Major indicator for straight movement
    else if (curvature < 0.5) score += 20;

    // Direction changes (lack of direction changes = bot-like)
    const directionChanges = features.directionChanges || 0;
    if (directionChanges === 0) score += 30;
    else if (directionChanges < 2) score += 15;

    return Math.min(100, score);
  }

  /**
   * Advanced typing-based bot detection - ENHANCED
   */
  calculateAdvancedTypingScore(features) {
    let score = 0;

    // Typing entropy (low entropy = bot-like) - MORE AGGRESSIVE
    const typingEntropy = features.typingEntropy || 0.5;
    if (typingEntropy < 0.4) score += 45; // Lowered threshold
    else if (typingEntropy < 0.6) score += 20;
    else if (typingEntropy > 0.8) score -= 5;

    // Key press patterns (rhythmic = bot-like) - MORE AGGRESSIVE
    const keyPattern = features.keyPressPattern || 0.5;
    if (keyPattern > 0.6) score += 50; // Lowered threshold
    else if (keyPattern > 0.4) score += 25;

    // Typing fluency (too fluent = bot-like) - MORE AGGRESSIVE
    const fluency = features.typingFluency || 0.5;
    if (fluency > 0.85) score += 40; // Lowered threshold
    else if (fluency > 0.7) score += 15;

    // Typing speed (too fast = bot-like) - MUCH MORE AGGRESSIVE
    const speed = features.typingSpeed || 0;
    if (speed > 50) score += 60; // Lowered threshold significantly
    else if (speed > 35) score += 30;
    else if (speed > 25) score += 15;
    else if (speed < 8) score += 10; // Too slow

    // Backspace frequency (no errors = bot-like) - MORE AGGRESSIVE
    const backspaceFreq = features.backspaceFrequency || 0;
    if (backspaceFreq === 0) score += 40; // Major bot indicator
    else if (backspaceFreq < 0.03) score += 25;
    else if (backspaceFreq < 0.05) score += 10;
    else if (backspaceFreq > 0.15) score -= 15; // High error rate is human

    // Perfect timing (robotic = bot-like) - MORE AGGRESSIVE
    const perfectTiming = features.perfectTimingScore || 0;
    if (perfectTiming > 0.7) score += 45; // Lowered threshold
    else if (perfectTiming > 0.5) score += 20;

    // Hesitation score (no hesitation = bot-like)
    const hesitation = features.hesitationScore || 0;
    if (hesitation === 0) score += 35;
    else if (hesitation < 0.1) score += 20;

    return Math.min(100, score);
  }

  /**
   * Temporal-based bot detection - ENHANCED
   */
  calculateTemporalScore(features) {
    let score = 0;

    // Time-based risk (unusual hours = bot-like) - MORE AGGRESSIVE
    const timeRisk = features.timeRiskScore || 0;
    score += timeRisk * 70; // Increased weight

    // Login hour analysis - MORE AGGRESSIVE
    const loginHour = features.loginHour || 12;
    if (loginHour >= 0 && loginHour < 5) score += 60; // Midnight to 5 AM - Extended
    else if (loginHour >= 5 && loginHour < 7) score += 40; // 5-7 AM
    else if (loginHour >= 23 && loginHour < 24) score += 30; // 11 PM-midnight
    else if (loginHour >= 22 && loginHour < 23) score += 20; // 10-11 PM

    // Unusual time detection - MORE AGGRESSIVE
    const isUnusualTime = features.isUnusualTime || false;
    if (isUnusualTime) score += 50; // Major bot indicator

    return Math.min(100, score);
  }

  /**
   * Advanced behavioral pattern detection
   */
  calculateAdvancedBehaviorScore(features) {
    let score = 0;

    // Robotic patterns
    const roboticScore = features.roboticPatternScore || 0;
    score += roboticScore * 40;

    // Human behavior score (low = bot-like)
    const humanScore = features.humanBehaviorScore || 0.5;
    if (humanScore < 0.3) score += 35;
    else if (humanScore < 0.5) score += 15;

    // Session duration (too short = bot-like)
    const sessionDuration = features.sessionDuration || 0;
    if (sessionDuration < 5000) score += 20; // Less than 5 seconds
    else if (sessionDuration < 10000) score += 10; // Less than 10 seconds

    return Math.min(100, score);
  }

  /**
   * Generate advanced score factors for display
   */
  generateAdvancedScoreFactors(ruleResults, features) {
    return {
      mouseMovement: {
        score: this.calculateAdvancedMouseScore(features),
        weight: 0.35,
        factors: [
          { name: 'Mouse Randomness', value: features.mouseRandomness || 0, impact: features.mouseRandomness < 0.3 ? 25 : -5 },
          { name: 'Path Complexity', value: features.pathComplexity || 0, impact: features.pathComplexity < 0.3 ? 20 : -5 },
          { name: 'Movement Entropy', value: features.movementEntropy || 0, impact: features.movementEntropy < 0.3 ? 15 : -3 },
          { name: 'Average Speed', value: features.averageSpeed || 0, impact: features.averageSpeed > 1500 ? 10 : -2 }
        ]
      },
      typingBehavior: {
        score: this.calculateAdvancedTypingScore(features),
        weight: 0.35,
        factors: [
          { name: 'Typing Entropy', value: features.typingEntropy || 0, impact: features.typingEntropy < 0.3 ? 25 : -5 },
          { name: 'Key Press Pattern', value: features.keyPressPattern || 0, impact: features.keyPressPattern > 0.7 ? 20 : -3 },
          { name: 'Typing Fluency', value: features.typingFluency || 0, impact: features.typingFluency > 0.9 ? 15 : -2 },
          { name: 'Backspace Usage', value: features.backspaceFrequency || 0, impact: features.backspaceFrequency === 0 ? 10 : -2 }
        ]
      },
      temporalAnalysis: {
        score: this.calculateTemporalScore(features),
        weight: 0.20,
        factors: [
          { name: 'Time Risk Score', value: features.timeRiskScore || 0, impact: (features.timeRiskScore || 0) * 30 },
          { name: 'Login Hour', value: features.loginHour || 12, impact: (features.loginHour >= 0 && features.loginHour < 4) ? 15 : -2 },
          { name: 'Unusual Time', value: features.isUnusualTime || false, impact: features.isUnusualTime ? 10 : -1 }
        ]
      },
      behavioralPatterns: {
        score: this.calculateAdvancedBehaviorScore(features),
        weight: 0.10,
        factors: [
          { name: 'Robotic Patterns', value: features.roboticPatternScore || 0, impact: (features.roboticPatternScore || 0) * 20 },
          { name: 'Human Behavior', value: features.humanBehaviorScore || 0.5, impact: features.humanBehaviorScore < 0.3 ? 10 : -2 },
          { name: 'Session Duration', value: features.sessionDuration || 0, impact: features.sessionDuration < 5000 ? 5 : -1 }
        ]
      }
    };
  }

  /**
   * Calculate production score based on real behavior analysis
   */
  calculateProductionScore(ruleResults, features) {
    let totalScore = 0;
    let totalWeight = 0;

    // Mouse movement factors (increased weight for speed detection)
    const mouseScore = this.calculateMouseScore(features);
    totalScore += mouseScore * 0.40; // Increased from 0.35
    totalWeight += 0.40;

    // Typing behavior factors (increased weight for speed detection)
    const typingScore = this.calculateTypingScore(features);
    totalScore += typingScore * 0.45; // Increased from 0.40
    totalWeight += 0.45;

    // Behavioral pattern factors
    const behaviorScore = this.calculateBehaviorScore(features);
    totalScore += behaviorScore * 0.15; // Decreased from 0.25
    totalWeight += 0.15;

    const finalScore = totalWeight > 0 ? totalScore / totalWeight : 0;
    return Math.min(100, Math.max(0, finalScore));
  }

  /**
   * Calculate mouse-based score
   */
  calculateMouseScore(features) {
    let score = 0;

    // Movement speed (very sensitive to fast movement)
    const speed = features.averageSpeed || 0;
    if (speed > 1500) score += 45; // Lowered threshold, increased score
    else if (speed > 800) score += 25; // Added medium range
    else if (speed < 30) score += 10;

    // Movement consistency (extremely sensitive to robotic consistency)
    const consistency = features.movementConsistency || 0;
    if (consistency > 0.85) score += 35; // Lowered threshold significantly

    // Curvature (very sensitive to straight movement)
    const curvature = features.curvatureScore || 0;
    if (curvature < 0.3) score += 40; // Much more sensitive to straight lines
    else if (curvature < 0.5) score += 20; // Added medium sensitivity

    // Pauses (no pauses is very suspicious)
    const pauses = features.movementPauses || 0;
    if (pauses === 0) score += 30;

    // Speed variance (no variance is extremely suspicious)
    const speedVariance = features.speedVariance || 0;
    if (speedVariance < 100) score += 35; // Much more sensitive

    // Max speed (very fast movements are extremely suspicious)
    const maxSpeed = features.maxSpeed || 0;
    if (maxSpeed > 3000) score += 40; // Lowered threshold, increased score

    // Direction changes (lack of direction changes is suspicious)
    const directionChanges = features.directionChanges || 0;
    if (directionChanges === 0) score += 25;

    return Math.min(100, score);
  }

  /**
   * Calculate typing-based score
   */
  calculateTypingScore(features) {
    let score = 0;

    // Typing speed (extremely sensitive to fast typing)
    const typingSpeed = features.typingSpeed || 0;
    if (typingSpeed > 60) score += 50; // Much lower threshold, higher score
    else if (typingSpeed > 40) score += 30; // Added medium range
    else if (typingSpeed > 25) score += 15; // Low-medium range
    else if (typingSpeed < 8) score += 5;

    // Perfect timing (very sensitive to robotic timing)
    const perfectTiming = features.perfectTimingScore || 0;
    if (perfectTiming > 0.6) score += 45; // Lowered threshold significantly

    // No backspace (very suspicious)
    const backspaceFreq = features.backspaceFrequency || 0;
    if (backspaceFreq === 0) score += 30;

    // No hesitation (very suspicious)
    const hesitation = features.hesitationScore || 0;
    if (hesitation === 0) score += 25;

    // Too consistent (extremely sensitive to robotic consistency)
    const consistency = features.typingConsistency || 0;
    if (consistency > 0.85) score += 40; // Lowered threshold significantly

    // Zero variance (extremely sensitive to identical timing)
    const variance = features.keyDelayVariance || 0;
    if (variance < 15) score += 45; // Much more sensitive

    // Very fast key delays (extremely suspicious)
    const avgKeyDelay = features.averageKeyDelay || 0;
    if (avgKeyDelay < 40) score += 35; // Lowered threshold

    return Math.min(100, score);
  }

  /**
   * Calculate behavior-based score
   */
  calculateBehaviorScore(features) {
    let score = 0;

    // Robotic patterns
    const roboticScore = features.roboticPatternScore || 0;
    score += roboticScore * 40;

    // Low human behavior score
    const humanScore = features.humanBehaviorScore || 0;
    if (humanScore < 0.3) score += 30;

    // Perfect coordination
    const coordination = features.mouseKeyboardCoordination || 0;
    if (coordination > 0.95) score += 20;

    // Low naturalness
    const naturalness = features.interactionNaturalness || 0;
    if (naturalness < 0.4) score += 25;

    return Math.min(100, score);
  }

  /**
   * Get detailed score breakdown
   */
  getScoreBreakdown(ruleResults, features) {
    const score = this.calculateScore(ruleResults, features);
    
    return {
      overall: {
        botProbability: score.botProbability,
        status: score.status,
        action: score.action,
        confidence: score.confidence
      },
      breakdown: score.factors,
      thresholds: this.thresholds,
      recommendations: this.getRecommendations(score),
      timestamp: score.timestamp
    };
  }

  /**
   * Get recommendations based on score
   */
  getRecommendations(score) {
    const recommendations = [];

    if (score.action === 'ALLOW_LOGIN') {
      recommendations.push({
        type: 'success',
        message: 'Login appears to be from a human user',
        priority: 'low'
      });
    } else if (score.action === 'STEP_UP_VERIFICATION') {
      recommendations.push({
        type: 'warning',
        message: 'Additional verification recommended',
        priority: 'medium'
      });
    } else if (score.action === 'BLOCK_LOGIN') {
      recommendations.push({
        type: 'danger',
        message: 'Login blocked due to suspicious behavior',
        priority: 'high'
      });
    }

    return recommendations;
  }

  /**
   * Update thresholds (for admin interface)
   */
  updateThresholds(newThresholds) {
    this.thresholds = { ...this.thresholds, ...newThresholds };
  }

  /**
   * Get current thresholds
   */
  getThresholds() {
    return { ...this.thresholds };
  }

  /**
   * Set demo score override
   */
  setDemoScore(score) {
    this.demofixedScore = score;
  }

  /**
   * Get demo score
   */
  getDemoScore() {
    return this.demofixedScore;
  }
}

module.exports = new ScoringEngine();
