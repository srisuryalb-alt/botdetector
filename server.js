const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// Import custom modules
const dataIngestion = require('./modules/dataIngestion');
const featureExtraction = require('./modules/featureExtraction');
const ruleEngine = require('./modules/ruleEngine');
const scoringEngine = require('./modules/scoringEngine');
const dataStore = require('./modules/dataStore');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Store active sessions
const activeSessions = new Map();

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  // Create new session
  const sessionId = uuidv4();
  activeSessions.set(socket.id, {
    sessionId,
    mouseEvents: [],
    typingEvents: [],
    startTime: Date.now()
  });
  
  socket.emit('session-created', { sessionId });
  
  // Handle mouse movement events
  socket.on('mouse-movement', (data) => {
    const session = activeSessions.get(socket.id);
    if (session) {
      const cleanedData = dataIngestion.processMouseData(data);
      if (cleanedData) {
        session.mouseEvents.push(cleanedData);
      }
    }
  });
  
  // Handle typing events
  socket.on('typing-event', (data) => {
    const session = activeSessions.get(socket.id);
    if (session) {
      const cleanedData = dataIngestion.processTypingData(data);
      if (cleanedData) {
        session.typingEvents.push(cleanedData);
      }
    }
  });
  
  // Handle login submission
  socket.on('login-submit', async (credentials) => {
    const session = activeSessions.get(socket.id);
    if (!session) {
      socket.emit('analysis-result', { error: 'Session not found' });
      return;
    }
    
    try {
      // Extract features
      const features = featureExtraction.extractFeatures(
        session.mouseEvents,
        session.typingEvents
      );
      
      // Apply rule engine
      const ruleResults = ruleEngine.analyze(features);
      
      // Calculate score
      const score = scoringEngine.calculateScore(ruleResults, features);
      
      // Store login attempt data
      const loginData = {
        email: credentials.email || 'user@example.com',
        botProbability: score.botProbability,
        status: score.status,
        action: score.action,
        responseTime: Date.now() - session.startTime,
        confidence: score.confidence,
        features,
        ruleResults
      };
      
      dataStore.storeLoginAttempt(loginData);
      
      // Send result back to client
      socket.emit('analysis-result', {
        botProbability: score.botProbability,
        status: score.status,
        action: score.action,
        responseTime: Date.now() - session.startTime,
        features,
        ruleResults,
        confidence: score.confidence
      });
      
      // Clean up session
      activeSessions.delete(socket.id);
      
    } catch (error) {
      console.error('Analysis error:', error);
      socket.emit('analysis-result', { 
        error: 'Analysis failed',
        botProbability: 85,
        status: 'BOT',
        action: 'BLOCK_LOGIN'
      });
    }
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    activeSessions.delete(socket.id);
  });
});

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.get('/api/logs', (req, res) => {
  res.json({ logs: Array.from(activeSessions.values()) });
});

// Admin dashboard API routes
app.get('/api/admin/statistics', (req, res) => {
  const stats = dataStore.getStatistics();
  res.json(stats);
});

app.get('/api/admin/attempts', (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const attempts = dataStore.getAllAttempts(limit);
  res.json(attempts);
});

app.get('/api/admin/attempts/recent', (req, res) => {
  const hours = parseInt(req.query.hours) || 24;
  const limit = parseInt(req.query.limit) || 100;
  const attempts = dataStore.getRecentAttempts(hours, limit);
  res.json(attempts);
});

app.get('/api/admin/attempts/status/:status', (req, res) => {
  const status = req.params.status.toUpperCase();
  const limit = parseInt(req.query.limit) || 50;
  const attempts = dataStore.getAttemptsByStatus(status, limit);
  res.json(attempts);
});

app.get('/api/admin/hourly-activity', (req, res) => {
  const hours = parseInt(req.query.hours) || 24;
  const activity = dataStore.getHourlyActivity(hours);
  res.json(activity);
});

app.get('/api/admin/bot-probability-distribution', (req, res) => {
  const distribution = dataStore.getBotProbabilityDistribution();
  res.json(distribution);
});

app.get('/api/admin/search', (req, res) => {
  const query = req.query.q || '';
  const limit = parseInt(req.query.limit) || 50;
  const attempts = dataStore.searchAttempts(query, limit);
  res.json(attempts);
});

app.get('/api/admin/export', (req, res) => {
  const data = dataStore.exportData();
  res.json(data);
});

app.post('/api/admin/cleanup', (req, res) => {
  const days = parseInt(req.body.days) || 7;
  const deleted = dataStore.clearOldData(days);
  res.json({ deleted, message: `Cleared ${deleted} old records` });
});

app.post('/api/admin/backup', (req, res) => {
  try {
    dataStore.createBackup();
    res.json({ success: true, message: 'Backup created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/admin/backups', (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const backupDir = path.join(__dirname, 'modules/data/backups');
    
    if (fs.existsSync(backupDir)) {
      const backupFiles = fs.readdirSync(backupDir)
        .filter(file => file.startsWith('loginAttempts-backup-'))
        .map(file => {
          const filePath = path.join(backupDir, file);
          const stats = fs.statSync(filePath);
          return {
            name: file,
            size: stats.size,
            created: stats.mtime.toISOString()
          };
        })
        .sort((a, b) => new Date(b.created) - new Date(a.created));
      
      res.json(backupFiles);
    } else {
      res.json([]);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/restore', (req, res) => {
  try {
    const { backupFile } = req.body;
    if (!backupFile) {
      return res.status(400).json({ error: 'Backup file name is required' });
    }

    const fs = require('fs');
    const path = require('path');
    const backupPath = path.join(__dirname, 'modules/data/backups', backupFile);
    
    if (!fs.existsSync(backupPath)) {
      return res.status(404).json({ error: 'Backup file not found' });
    }

    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
    dataStore.loginAttempts = backupData.loginAttempts || [];
    dataStore.saveDataToFile();
    
    res.json({ 
      success: true, 
      message: `Restored ${dataStore.loginAttempts.length} login attempts from backup`,
      totalAttempts: dataStore.loginAttempts.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

const PORT = process.env.PORT || 0; // Let OS assign random port
server.listen(PORT, () => {
  const actualPort = server.address().port;
  console.log(`🚀 Bot Detector Server running on port ${actualPort}`);
  console.log(`📊 Admin Dashboard: http://localhost:${actualPort}/admin`);
  console.log(`🔐 Login Page: http://localhost:${actualPort}/`);
});
