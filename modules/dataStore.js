/**
 * Data Storage Module
 * Stores and manages login attempt data for the admin dashboard
 */

const fs = require('fs');
const path = require('path');

class DataStore {
  constructor() {
    this.loginAttempts = [];
    this.maxAttempts = 10000; // Keep last 10000 attempts
    this.dataFile = path.join(__dirname, '../data/loginAttempts.json');
    this.backupDir = path.join(__dirname, '../data/backups');
    this.initializeStorage();
  }

  /**
   * Initialize file-based storage
   */
  initializeStorage() {
    try {
      // Create data directory if it doesn't exist
      const dataDir = path.dirname(this.dataFile);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
        console.log('📁 Created data directory:', dataDir);
      }

      // Create backup directory
      if (!fs.existsSync(this.backupDir)) {
        fs.mkdirSync(this.backupDir, { recursive: true });
        console.log('📁 Created backup directory:', this.backupDir);
      }

      // Load existing data
      this.loadDataFromFile();
    } catch (error) {
      console.error('❌ Error initializing storage:', error);
    }
  }

  /**
   * Load data from file
   */
  loadDataFromFile() {
    try {
      if (fs.existsSync(this.dataFile)) {
        const fileData = fs.readFileSync(this.dataFile, 'utf8');
        const parsedData = JSON.parse(fileData);
        this.loginAttempts = parsedData.loginAttempts || [];
        console.log(`📂 Loaded ${this.loginAttempts.length} login attempts from file`);
      } else {
        console.log('📂 No existing data file found, starting fresh');
        this.loginAttempts = [];
      }
    } catch (error) {
      console.error('❌ Error loading data from file:', error);
      this.loginAttempts = [];
    }
  }

  /**
   * Save data to file
   */
  saveDataToFile() {
    try {
      const dataToSave = {
        loginAttempts: this.loginAttempts,
        lastUpdated: new Date().toISOString(),
        totalAttempts: this.loginAttempts.length
      };

      fs.writeFileSync(this.dataFile, JSON.stringify(dataToSave, null, 2));
      console.log(`💾 Saved ${this.loginAttempts.length} login attempts to file`);
    } catch (error) {
      console.error('❌ Error saving data to file:', error);
    }
  }

  /**
   * Create backup of current data
   */
  createBackup() {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupFile = path.join(this.backupDir, `loginAttempts-backup-${timestamp}.json`);
      
      const backupData = {
        loginAttempts: this.loginAttempts,
        backupTime: new Date().toISOString(),
        totalAttempts: this.loginAttempts.length
      };

      fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));
      console.log(`📦 Created backup: ${backupFile}`);

      // Clean up old backups (keep only last 10)
      this.cleanupOldBackups();
    } catch (error) {
      console.error('❌ Error creating backup:', error);
    }
  }

  /**
   * Clean up old backup files
   */
  cleanupOldBackups() {
    try {
      const backupFiles = fs.readdirSync(this.backupDir)
        .filter(file => file.startsWith('loginAttempts-backup-'))
        .map(file => ({
          name: file,
          path: path.join(this.backupDir, file),
          time: fs.statSync(path.join(this.backupDir, file)).mtime
        }))
        .sort((a, b) => b.time - a.time);

      // Keep only the 10 most recent backups
      if (backupFiles.length > 10) {
        const filesToDelete = backupFiles.slice(10);
        filesToDelete.forEach(file => {
          fs.unlinkSync(file.path);
          console.log(`🗑️ Deleted old backup: ${file.name}`);
        });
      }
    } catch (error) {
      console.error('❌ Error cleaning up backups:', error);
    }
  }

  /**
   * Store a new login attempt
   */
  storeLoginAttempt(loginData) {
    const attempt = {
      id: Date.now() + Math.random(),
      timestamp: new Date().toISOString(),
      email: loginData.email || 'unknown@example.com',
      botProbability: loginData.botProbability || 0,
      status: loginData.status || 'UNKNOWN',
      action: loginData.action || 'UNKNOWN',
      responseTime: loginData.responseTime || 0,
      confidence: loginData.confidence || 0,
      features: loginData.features || {},
      ruleResults: loginData.ruleResults || {},
      // Extract key metrics for display
      typingSpeed: loginData.features?.typingSpeed || 0,
      mouseRandomness: loginData.features?.mouseRandomness || 0,
      pathComplexity: loginData.features?.pathComplexity || 0,
      backspaceFrequency: loginData.features?.backspaceFrequency || 0,
      timeRiskScore: loginData.features?.timeRiskScore || 0,
      loginHour: loginData.features?.loginHour || 0,
      // Additional metrics
      averageKeyDelay: loginData.features?.averageKeyDelay || 0,
      movementConsistency: loginData.features?.movementConsistency || 0,
      perfectTimingScore: loginData.features?.perfectTimingScore || 0
    };

    this.loginAttempts.unshift(attempt);

    // Keep only the latest attempts
    if (this.loginAttempts.length > this.maxAttempts) {
      this.loginAttempts = this.loginAttempts.slice(0, this.maxAttempts);
    }

    // Save to file immediately to ensure persistence
    this.saveDataToFile();

    // Create backup every 10 attempts
    if (this.loginAttempts.length % 10 === 0) {
      this.createBackup();
    }

    console.log(`📊 Stored login attempt: ${attempt.status} (${attempt.botProbability}% bot probability) - Total: ${this.loginAttempts.length}`);
    return attempt;
  }

  /**
   * Get all login attempts
   */
  getAllAttempts(limit = 50) {
    return this.loginAttempts.slice(0, limit);
  }

  /**
   * Get login attempts by status
   */
  getAttemptsByStatus(status, limit = 50) {
    return this.loginAttempts
      .filter(attempt => attempt.status === status)
      .slice(0, limit);
  }

  /**
   * Get recent login attempts
   */
  getRecentAttempts(hours = 24, limit = 100) {
    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.loginAttempts
      .filter(attempt => new Date(attempt.timestamp) > cutoffTime)
      .slice(0, limit);
  }

  /**
   * Get statistics
   */
  getStatistics() {
    const total = this.loginAttempts.length;
    if (total === 0) {
      return {
        total: 0,
        human: 0,
        suspicious: 0,
        bot: 0,
        averageBotProbability: 0,
        averageTypingSpeed: 0,
        averageResponseTime: 0,
        recentActivity: []
      };
    }

    const human = this.loginAttempts.filter(a => a.status === 'HUMAN').length;
    const suspicious = this.loginAttempts.filter(a => a.status === 'SUSPICIOUS').length;
    const bot = this.loginAttempts.filter(a => a.status === 'BOT' || a.status === 'LIKELY_BOT').length;

    const averageBotProbability = this.loginAttempts.reduce((sum, a) => sum + a.botProbability, 0) / total;
    const averageTypingSpeed = this.loginAttempts.reduce((sum, a) => sum + a.typingSpeed, 0) / total;
    const averageResponseTime = this.loginAttempts.reduce((sum, a) => sum + a.responseTime, 0) / total;

    const recentActivity = this.getRecentAttempts(1, 10);

    return {
      total,
      human,
      suspicious,
      bot,
      averageBotProbability: Math.round(averageBotProbability),
      averageTypingSpeed: Math.round(averageTypingSpeed),
      averageResponseTime: Math.round(averageResponseTime),
      recentActivity
    };
  }

  /**
   * Get hourly activity data for charts
   */
  getHourlyActivity(hours = 24) {
    const hourlyData = [];
    const now = new Date();

    for (let i = hours - 1; i >= 0; i--) {
      const hourStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - i, 0, 0);
      const hourEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - i, 59, 59);

      const attemptsInHour = this.loginAttempts.filter(attempt => {
        const attemptTime = new Date(attempt.timestamp);
        return attemptTime >= hourStart && attemptTime <= hourEnd;
      });

      hourlyData.push({
        hour: hourStart.getHours(),
        hourLabel: hourStart.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        total: attemptsInHour.length,
        human: attemptsInHour.filter(a => a.status === 'HUMAN').length,
        suspicious: attemptsInHour.filter(a => a.status === 'SUSPICIOUS').length,
        bot: attemptsInHour.filter(a => a.status === 'BOT' || a.status === 'LIKELY_BOT').length
      });
    }

    return hourlyData;
  }

  /**
   * Get bot probability distribution
   */
  getBotProbabilityDistribution() {
    const ranges = [
      { label: '0-20%', min: 0, max: 20, count: 0 },
      { label: '21-40%', min: 21, max: 40, count: 0 },
      { label: '41-60%', min: 41, max: 60, count: 0 },
      { label: '61-80%', min: 61, max: 80, count: 0 },
      { label: '81-100%', min: 81, max: 100, count: 0 }
    ];

    this.loginAttempts.forEach(attempt => {
      const range = ranges.find(r => attempt.botProbability >= r.min && attempt.botProbability <= r.max);
      if (range) range.count++;
    });

    return ranges;
  }

  /**
   * Search login attempts
   */
  searchAttempts(query, limit = 50) {
    const lowerQuery = query.toLowerCase();
    return this.loginAttempts
      .filter(attempt => 
        attempt.email.toLowerCase().includes(lowerQuery) ||
        attempt.status.toLowerCase().includes(lowerQuery) ||
        attempt.action.toLowerCase().includes(lowerQuery)
      )
      .slice(0, limit);
  }

  /**
   * Clear old data (keep only recent attempts)
   */
  clearOldData(days = 7) {
    const cutoffTime = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const beforeCount = this.loginAttempts.length;
    this.loginAttempts = this.loginAttempts.filter(attempt => new Date(attempt.timestamp) > cutoffTime);
    const afterCount = this.loginAttempts.length;
    
    console.log(`🧹 Cleared ${beforeCount - afterCount} old login attempts (kept ${afterCount})`);
    return beforeCount - afterCount;
  }

  /**
   * Export data to JSON
   */
  exportData() {
    return {
      exportDate: new Date().toISOString(),
      totalAttempts: this.loginAttempts.length,
      statistics: this.getStatistics(),
      attempts: this.getAllAttempts()
    };
  }
}

module.exports = new DataStore();
