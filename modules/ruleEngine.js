/**
 * Rule Engine
 * Applies multi-layer rule-based analysis to detect bot-like behavior
 */

class RuleEngine {
  constructor() {
    this.rules = {
      mouseMovement: this.getMouseMovementRules(),
      typingSpeed: this.getTypingSpeedRules(),
      behavioralPattern: this.getBehavioralPatternRules()
    };
  }

  /**
   * Analyze features using all rule sets
   */
  analyze(features) {
    const results = {
      mouseMovement: this.applyRuleSet(this.rules.mouseMovement, features),
      typingSpeed: this.applyRuleSet(this.rules.typingSpeed, features),
      behavioralPattern: this.applyRuleSet(this.rules.behavioralPattern, features),
      overall: {
        suspiciousScore: 0,
        triggeredRules: [],
        totalRules: 0
      }
    };

    // Calculate overall scores
    this.calculateOverallScores(results);

    return results;
  }

  /**
   * Mouse Movement Rules
   */
  getMouseMovementRules() {
    return [
      {
        id: 'mouse_too_straight',
        name: 'Too Straight Movement',
        description: 'Mouse movement is unnaturally straight',
        weight: 0.15,
        condition: (features) => features.curvatureScore < 0.1,
        severity: 'medium'
      },
      {
        id: 'mouse_no_pauses',
        name: 'No Movement Pauses',
        description: 'Continuous mouse movement without natural pauses',
        weight: 0.12,
        condition: (features) => features.movementPauses === 0,
        severity: 'medium'
      },
      {
        id: 'mouse_unrealistic_speed',
        name: 'Unrealistic Speed',
        description: 'Mouse speed exceeds human capabilities',
        weight: 0.18,
        condition: (features) => features.maxSpeed > 5000, // pixels per second
        severity: 'high'
      },
      {
        id: 'mouse_perfect_path',
        name: 'Perfect Robotic Path',
        description: 'Movement shows robotic precision',
        weight: 0.20,
        condition: (features) => features.movementConsistency > 0.95 && features.speedVariance < 100,
        severity: 'high'
      },
      {
        id: 'mouse_irregular_movement',
        name: 'Irregular Movement Pattern',
        description: 'Movement shows irregular patterns',
        weight: 0.10,
        condition: (features) => features.movementIrregularity > 2,
        severity: 'low'
      },
      {
        id: 'mouse_no_direction_changes',
        name: 'No Direction Changes',
        description: 'Mouse moves in single direction',
        weight: 0.10,
        condition: (features) => features.directionChanges === 0,
        severity: 'low'
      },
      {
        id: 'mouse_constant_acceleration',
        name: 'Constant Acceleration',
        description: 'Unnatural constant acceleration pattern',
        weight: 0.15,
        condition: (features) => features.accelerationPattern < 50,
        severity: 'medium'
      }
    ];
  }

  /**
   * Typing Speed Rules
   */
  getTypingSpeedRules() {
    return [
      {
        id: 'typing_very_fast',
        name: 'Very Fast Typing',
        description: 'Typing speed exceeds normal human capabilities',
        weight: 0.20,
        condition: (features) => features.typingSpeed > 120, // WPM
        severity: 'high'
      },
      {
        id: 'typing_perfect_timing',
        name: 'Perfect Equal Timing',
        description: 'Key presses have robotic equal timing',
        weight: 0.25,
        condition: (features) => features.perfectTimingScore > 0.8,
        severity: 'high'
      },
      {
        id: 'typing_no_backspace',
        name: 'No Backspace Usage',
        description: 'No corrections made during typing',
        weight: 0.15,
        condition: (features) => features.backspaceFrequency === 0,
        severity: 'medium'
      },
      {
        id: 'typing_no_hesitation',
        name: 'No Hesitation',
        description: 'No natural pauses in typing',
        weight: 0.18,
        condition: (features) => features.hesitationScore === 0,
        severity: 'medium'
      },
      {
        id: 'typing_too_consistent',
        name: 'Too Consistent',
        description: 'Typing rhythm is unnaturally consistent',
        weight: 0.12,
        condition: (features) => features.typingConsistency > 0.95,
        severity: 'medium'
      },
      {
        id: 'typing_zero_variance',
        name: 'Zero Key Delay Variance',
        description: 'All key delays are identical',
        weight: 0.20,
        condition: (features) => features.keyDelayVariance < 10,
        severity: 'high'
      },
      {
        id: 'typing_smooth',
        name: 'Unnatural Smoothness',
        description: 'Typing is too smooth to be human',
        weight: 0.15,
        condition: (features) => features.typingSmoothness > 0.98,
        severity: 'medium'
      }
    ];
  }

  /**
   * Behavioral Pattern Rules
   */
  getBehavioralPatternRules() {
    return [
      {
        id: 'pattern_repeated_behavior',
        name: 'Repeated Identical Behavior',
        description: 'Exact same behavior pattern repeated',
        weight: 0.20,
        condition: (features) => features.roboticPatternScore > 0.8,
        severity: 'high'
      },
      {
        id: 'pattern_robotic_interaction',
        name: 'Robotic Interaction',
        description: 'Interaction appears robotic',
        weight: 0.18,
        condition: (features) => features.humanBehaviorScore < 0.3,
        severity: 'high'
      },
      {
        id: 'pattern_session_similarity',
        name: 'Session Similarity',
        description: 'Behavior matches previous bot sessions',
        weight: 0.15,
        condition: (features) => features.roboticPatternScore > 0.7,
        severity: 'medium'
      },
      {
        id: 'pattern_perfect_coordination',
        name: 'Perfect Coordination',
        description: 'Mouse and keyboard coordination is too perfect',
        weight: 0.12,
        condition: (features) => features.mouseKeyboardCoordination > 0.95,
        severity: 'medium'
      },
      {
        id: 'pattern_no_naturalness',
        name: 'No Natural Behavior',
        description: 'Lacks natural human behavior patterns',
        weight: 0.20,
        condition: (features) => features.interactionNaturalness < 0.4,
        severity: 'high'
      },
      {
        id: 'pattern_synthetic_timing',
        name: 'Synthetic Timing',
        description: 'Timing patterns appear synthetic',
        weight: 0.15,
        condition: (features) => features.roboticPatternScore > 0.6,
        severity: 'medium'
      }
    ];
  }

  /**
   * Apply a set of rules to features
   */
  applyRuleSet(ruleSet, features) {
    const results = {
      triggeredRules: [],
      totalScore: 0,
      maxScore: 0,
      severity: { low: 0, medium: 0, high: 0 }
    };

    ruleSet.forEach(rule => {
      results.maxScore += rule.weight;
      
      if (rule.condition(features)) {
        results.triggeredRules.push({
          id: rule.id,
          name: rule.name,
          description: rule.description,
          weight: rule.weight,
          severity: rule.severity
        });
        
        results.totalScore += rule.weight;
        results.severity[rule.severity]++;
      }
    });

    results.scorePercentage = results.maxScore > 0 ? (results.totalScore / results.maxScore) * 100 : 0;
    results.riskLevel = this.calculateRiskLevel(results.scorePercentage, results.severity);

    return results;
  }

  /**
   * Calculate overall scores from all rule sets
   */
  calculateOverallScores(results) {
    const allResults = [results.mouseMovement, results.typingSpeed, results.behavioralPattern];
    
    results.overall.totalRules = allResults.reduce((sum, r) => sum + r.triggeredRules.length, 0);
    results.overall.triggeredRules = [
      ...results.mouseMovement.triggeredRules,
      ...results.typingSpeed.triggeredRules,
      ...results.behavioralPattern.triggeredRules
    ];
    
    // Calculate weighted suspicious score
    const mouseWeight = 0.35;
    const typingWeight = 0.40;
    const behaviorWeight = 0.25;
    
    results.overall.suspiciousScore = 
      (results.mouseMovement.scorePercentage * mouseWeight) +
      (results.typingSpeed.scorePercentage * typingWeight) +
      (results.behavioralPattern.scorePercentage * behaviorWeight);
    
    // Determine overall risk level
    results.overall.riskLevel = this.calculateRiskLevel(
      results.overall.suspiciousScore,
      {
        low: results.mouseMovement.severity.low + results.typingSpeed.severity.low + results.behavioralPattern.severity.low,
        medium: results.mouseMovement.severity.medium + results.typingSpeed.severity.medium + results.behavioralPattern.severity.medium,
        high: results.mouseMovement.severity.high + results.typingSpeed.severity.high + results.behavioralPattern.severity.high
      }
    );

    // Generate recommendations
    results.overall.recommendations = this.generateRecommendations(results);
  }

  /**
   * Calculate risk level based on score and severity
   */
  calculateRiskLevel(score, severity) {
    if (score > 70 || severity.high > 2) return 'CRITICAL';
    if (score > 50 || severity.high > 0) return 'HIGH';
    if (score > 30 || severity.medium > 3) return 'MEDIUM';
    if (score > 15 || severity.medium > 1) return 'LOW';
    return 'MINIMAL';
  }

  /**
   * Generate recommendations based on analysis
   */
  generateRecommendations(results) {
    const recommendations = [];
    
    if (results.overall.suspiciousScore > 70) {
      recommendations.push({
        action: 'BLOCK',
        reason: 'High bot probability detected',
        priority: 'HIGH'
      });
    } else if (results.overall.suspiciousScore > 40) {
      recommendations.push({
        action: 'STEP_UP',
        reason: 'Suspicious behavior detected',
        priority: 'MEDIUM'
      });
    } else {
      recommendations.push({
        action: 'ALLOW',
        reason: 'Human behavior detected',
        priority: 'LOW'
      });
    }
    
    // Add specific rule-based recommendations
    if (results.typingSpeed.triggeredRules.some(r => r.id === 'typing_perfect_timing')) {
      recommendations.push({
        action: 'MONITOR',
        reason: 'Perfect typing timing detected',
        priority: 'MEDIUM'
      });
    }
    
    if (results.mouseMovement.triggeredRules.some(r => r.id === 'mouse_perfect_path')) {
      recommendations.push({
        action: 'MONITOR',
        reason: 'Robotic mouse movement detected',
        priority: 'MEDIUM'
      });
    }
    
    return recommendations;
  }

  /**
   * Get rule by ID
   */
  getRuleById(ruleId) {
    for (const category in this.rules) {
      const rule = this.rules[category].find(r => r.id === ruleId);
      if (rule) return rule;
    }
    return null;
  }

  /**
   * Get all rules for admin interface
   */
  getAllRules() {
    return {
      mouseMovement: this.rules.mouseMovement,
      typingSpeed: this.rules.typingSpeed,
      behavioralPattern: this.rules.behavioralPattern
    };
  }

  /**
   * Update rule configuration (for admin interface)
   */
  updateRule(ruleId, updates) {
    for (const category in this.rules) {
      const ruleIndex = this.rules[category].findIndex(r => r.id === ruleId);
      if (ruleIndex !== -1) {
        this.rules[category][ruleIndex] = { ...this.rules[category][ruleIndex], ...updates };
        return true;
      }
    }
    return false;
  }

  /**
   * Add new rule (for admin interface)
   */
  addRule(category, rule) {
    if (this.rules[category]) {
      this.rules[category].push(rule);
      return true;
    }
    return false;
  }

  /**
   * Remove rule (for admin interface)
   */
  removeRule(ruleId) {
    for (const category in this.rules) {
      const ruleIndex = this.rules[category].findIndex(r => r.id === ruleId);
      if (ruleIndex !== -1) {
        this.rules[category].splice(ruleIndex, 1);
        return true;
      }
    }
    return false;
  }
}

module.exports = new RuleEngine();
