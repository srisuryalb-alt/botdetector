import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import axios from 'axios';
import { 
  Shield, 
  Activity, 
  Users, 
  Bot,
  TrendingUp, 
  AlertTriangle,
  Server,
  Database,
  Wifi,
  HardDrive,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  Settings,
  Eye,
  Home,
  Search,
  Download,
  Trash2
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DashboardContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  position: relative;
  z-index: 1;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
`;

const TitleSection = styled.div`
  color: white;
`;

const Title = styled.h1`
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Subtitle = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  margin-bottom: 0;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 12px;
  
  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const HeaderButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
`;

const StatCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 24px;
  position: relative;
  overflow: hidden;
`;

const StatIcon = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  color: rgba(255, 255, 255, 0.2);
`;

const StatValue = styled.div`
  font-size: 32px;
  font-weight: 700;
  color: white;
  margin-bottom: 8px;
`;

const StatLabel = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 500;
`;

const StatChange = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  color: ${props => props.positive ? '#10b981' : '#ef4444'};
  font-size: 12px;
`;

const MainGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
  margin-bottom: 32px;
  
  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const Card = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  padding: 24px;
`;

const CardTitle = styled.h3`
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const LogsContainer = styled.div`
  max-height: 400px;
  overflow-y: auto;
  padding-right: 8px;
  
  &::-webkit-scrollbar {
    width: 6px;
  }
  
  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;
  }
`;

const LogItem = styled(motion.div)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  margin-bottom: 8px;
  border-left: 3px solid ${props => props.status === 'HUMAN' ? '#10b981' : props.status === 'BOT' ? '#ef4444' : '#f59e0b'};
`;

const LogIcon = styled.div`
  color: ${props => props.status === 'HUMAN' ? '#10b981' : props.status === 'BOT' ? '#ef4444' : '#f59e0b'};
`;

const LogContent = styled.div`
  flex: 1;
  color: white;
  font-size: 14px;
`;

const LogTime = styled.div`
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
`;

const LogScore = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
  font-weight: 600;
`;

const InfrastructureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
`;

const InfrastructureCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
    transform: translateY(-2px);
  }
`;

const InfrastructureIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  margin-bottom: 12px;
  color: rgba(255, 255, 255, 0.8);
`;

const InfrastructureName = styled.div`
  color: white;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
`;

const InfrastructureStatus = styled.div`
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
`;

const ChartContainer = styled.div`
  height: 300px;
  margin-bottom: 24px;
`;

// Modal Components
const ModalOverlay = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  padding: 32px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const ModalTitle = styled.h2`
  color: white;
  font-size: 24px;
  font-weight: 600;
  display: flex;
  align-items: center;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  font-size: 28px;
  cursor: pointer;
  padding: 4px;
  transition: color 0.3s ease;
  
  &:hover {
    color: white;
  }
`;

const ModalBody = styled.div`
  margin-bottom: 24px;
`;

const SettingSection = styled.div`
  margin-bottom: 32px;
`;

const SettingTitle = styled.h3`
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
`;

const SettingItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  
  &:last-child {
    border-bottom: none;
  }
`;

const SettingLabel = styled.div`
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
`;

const SettingValue = styled.div`
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  font-weight: 500;
`;

const ToggleSwitch = styled.div`
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
`;

const ToggleSlider = styled.span`
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.2);
  transition: 0.4s;
  border-radius: 24px;
  
  &:before {
    position: absolute;
    content: "";
    height: 18px;
    width: 18px;
    left: 3px;
    bottom: 3px;
    background: white;
    transition: 0.4s;
    border-radius: 50%;
  }
`;

const ToggleInput = styled.input`
  opacity: 0;
  width: 0;
  height: 0;

  &:checked + span {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  }

  &:checked + span:before {
    transform: translateX(26px);
  }
`;

const ModalFooter = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
`;

const SaveButton = styled.button`
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  }
`;

const CancelButton = styled.button`
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.15);
  }
`;

const AdminDashboard = () => {
  const [loginAttempts, setLoginAttempts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    human: 0,
    suspicious: 0,
    bot: 0,
    averageBotProbability: 0,
    averageTypingSpeed: 0,
    averageResponseTime: 0,
    recentActivity: []
  });
  const [hourlyActivity, setHourlyActivity] = useState([]);
  const [botDistribution, setBotDistribution] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [backups, setBackups] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      // Fetch statistics
      const statsResponse = await axios.get('/api/admin/statistics');
      setStats(statsResponse.data);

      // Fetch recent attempts
      const attemptsResponse = await axios.get('/api/admin/attempts?limit=20');
      setLoginAttempts(attemptsResponse.data);

      // Fetch hourly activity
      const hourlyResponse = await axios.get('/api/admin/hourly-activity?hours=24');
      setHourlyActivity(hourlyResponse.data);

      // Fetch bot probability distribution
      const distributionResponse = await axios.get('/api/admin/bot-probability-distribution');
      setBotDistribution(distributionResponse.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      try {
        const response = await axios.get(`/api/admin/search?q=${query}&limit=50`);
        setLoginAttempts(response.data);
      } catch (error) {
        console.error('Search failed:', error);
      }
    } else {
      fetchData();
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get('/api/admin/export');
      const data = response.data;
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bot-detector-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleCleanup = async () => {
    try {
      const response = await axios.post('/api/admin/cleanup', { days: 7 });
      console.log(response.data.message);
      fetchData();
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  };

  const handleBackup = async () => {
    try {
      const response = await axios.post('/api/admin/backup');
      console.log(response.data.message);
      fetchData();
    } catch (error) {
      console.error('Backup failed:', error);
    }
  };

  const handleShowBackups = async () => {
    try {
      const response = await axios.get('/api/admin/backups');
      setBackups(response.data);
      setShowBackupModal(true);
    } catch (error) {
      console.error('Failed to fetch backups:', error);
    }
  };

  const handleRestore = async (backupFile) => {
    if (window.confirm('Are you sure you want to restore from this backup? This will replace all current data.')) {
      try {
        const response = await axios.post('/api/admin/restore', { backupFile });
        console.log(response.data.message);
        setShowBackupModal(false);
        fetchData();
      } catch (error) {
        console.error('Restore failed:', error);
      }
    }
  };

  const handleSettings = () => {
    setShowSettings(true);
  };

  const handleCloseSettings = () => {
    setShowSettings(false);
  };

  // Use real data from API
  const chartData = hourlyActivity.map(hour => ({
    name: hour.hourLabel,
    humans: hour.human,
    bots: hour.bot,
    suspicious: hour.suspicious
  }));

  const pieData = [
    { name: 'Human', value: stats.human, color: '#10b981' },
    { name: 'Suspicious', value: stats.suspicious, color: '#f59e0b' },
    { name: 'Bot', value: stats.bot, color: '#ef4444' }
  ].filter(item => item.value > 0);

  const infrastructure = [
    { name: 'Load Balancer', icon: Wifi, status: 'Active', load: '45%' },
    { name: 'App Server 1', icon: Server, status: 'Active', load: '62%' },
    { name: 'App Server 2', icon: Server, status: 'Active', load: '38%' },
    { name: 'Redis Cache', icon: Database, status: 'Active', load: '71%' },
    { name: 'Database', icon: HardDrive, status: 'Active', load: '54%' },
    { name: 'Analytics Engine', icon: BarChart3, status: 'Active', load: '29%' }
  ];

  return (
    <DashboardContainer>
      <Header>
        <TitleSection>
          <Title>Admin Dashboard</Title>
          <Subtitle>Bot Detection System Control Center</Subtitle>
        </TitleSection>
        <HeaderActions>
          <HeaderButton onClick={() => window.location.href = '/'}>
            <Home size={16} />
            Login Page
          </HeaderButton>
          <HeaderButton onClick={handleRefresh}>
            <RefreshCw size={16} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            Refresh
          </HeaderButton>
          <HeaderButton onClick={handleSettings}>
            <Settings size={16} />
            Settings
          </HeaderButton>
        </HeaderActions>
      </Header>

      <StatsGrid>
        <StatCard whileHover={{ scale: 1.02 }}>
          <StatIcon>
            <Users size={24} />
          </StatIcon>
          <StatValue>{stats.total.toLocaleString()}</StatValue>
          <StatLabel>Total Attempts</StatLabel>
          <StatChange positive>
            <TrendingUp size={12} />
            Live tracking
          </StatChange>
        </StatCard>

        <StatCard whileHover={{ scale: 1.02 }}>
          <StatIcon>
            <CheckCircle size={24} />
          </StatIcon>
          <StatValue>{stats.human.toLocaleString()}</StatValue>
          <StatLabel>Human Detections</StatLabel>
          <StatChange positive>
            <TrendingUp size={12} />
            {stats.total > 0 ? Math.round((stats.human / stats.total) * 100) : 0}% of total
          </StatChange>
        </StatCard>

        <StatCard whileHover={{ scale: 1.02 }}>
          <StatIcon>
            <Bot size={24} />
          </StatIcon>
          <StatValue>{stats.bot.toLocaleString()}</StatValue>
          <StatLabel>Bot Detections</StatLabel>
          <StatChange>
            <TrendingUp size={12} />
            {stats.total > 0 ? Math.round((stats.bot / stats.total) * 100) : 0}% of total
          </StatChange>
        </StatCard>

        <StatCard whileHover={{ scale: 1.02 }}>
          <StatIcon>
            <Activity size={24} />
          </StatIcon>
          <StatValue>{stats.averageBotProbability}%</StatValue>
          <StatLabel>Avg Bot Score</StatLabel>
          <StatChange positive>
            <TrendingUp size={12} />
            Avg {stats.averageTypingSpeed} WPM
          </StatChange>
        </StatCard>
      </StatsGrid>

      <MainGrid>
        <Card>
          <CardTitle>
            <Eye size={18} />
            Login Attempts ({loginAttempts.length})
          </CardTitle>
          <div style={{ marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.5)' }} />
              <input
                type="text"
                placeholder="Search by email or status..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 36px',
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px',
                  color: 'white',
                  fontSize: '14px'
                }}
              />
            </div>
            <HeaderButton onClick={handleExport} style={{ padding: '8px 16px', fontSize: '12px' }}>
              <Download size={14} />
              Export
            </HeaderButton>
            <HeaderButton onClick={handleBackup} style={{ padding: '8px 16px', fontSize: '12px' }}>
              <Database size={14} />
              Backup
            </HeaderButton>
            <HeaderButton onClick={handleShowBackups} style={{ padding: '8px 16px', fontSize: '12px' }}>
              <RefreshCw size={14} />
              Restore
            </HeaderButton>
            <HeaderButton onClick={handleCleanup} style={{ padding: '8px 16px', fontSize: '12px' }}>
              <Trash2 size={14} />
              Cleanup
            </HeaderButton>
          </div>
          <LogsContainer>
            <AnimatePresence>
              {loginAttempts.map((attempt, index) => (
                <LogItem
                  key={attempt.id}
                  status={attempt.status}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <LogIcon status={attempt.status}>
                    {attempt.status === 'HUMAN' ? (
                      <CheckCircle size={16} />
                    ) : attempt.status === 'BOT' || attempt.status === 'LIKELY_BOT' ? (
                      <XCircle size={16} />
                    ) : (
                      <AlertTriangle size={16} />
                    )}
                  </LogIcon>
                  <LogContent>
                    <div style={{ fontWeight: 600 }}>{attempt.email}</div>
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
                      {attempt.typingSpeed} WPM • {attempt.responseTime}ms • {attempt.action.replace('_', ' ')}
                    </div>
                    <LogTime>{new Date(attempt.timestamp).toLocaleTimeString()}</LogTime>
                  </LogContent>
                  <LogScore style={{ 
                    color: attempt.botProbability > 60 ? '#ef4444' : 
                           attempt.botProbability > 25 ? '#f59e0b' : '#10b981' 
                  }}>
                    {attempt.botProbability}%
                  </LogScore>
                </LogItem>
              ))}
            </AnimatePresence>
          </LogsContainer>
        </Card>

        <Card>
          <CardTitle>
            <Server size={18} />
            Infrastructure Status
          </CardTitle>
          <InfrastructureGrid>
            {infrastructure.map((item, index) => (
              <InfrastructureCard key={index}>
                <InfrastructureIcon>
                  <item.icon size={24} />
                </InfrastructureIcon>
                <InfrastructureName>{item.name}</InfrastructureName>
                <InfrastructureStatus>{item.status} • {item.load}</InfrastructureStatus>
              </InfrastructureCard>
            ))}
          </InfrastructureGrid>
        </Card>
      </MainGrid>

      <MainGrid>
        <Card>
          <CardTitle>
            <BarChart3 size={18} />
            Weekly Detection Trends
          </CardTitle>
          <ChartContainer>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.6)" />
                <YAxis stroke="rgba(255,255,255,0.6)" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Line type="monotone" dataKey="humans" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="bots" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Card>

        <Card>
          <CardTitle>
            <PieChart size={18} />
            Detection Distribution
          </CardTitle>
          <ChartContainer>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(0,0,0,0.8)', 
                    border: '1px solid rgba(255,255,255,0.2)',
                    borderRadius: '8px'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
        </Card>
      </MainGrid>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseSettings}
          >
            <ModalContent
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <ModalHeader>
                <ModalTitle>
                  <Settings size={20} style={{ marginRight: 8 }} />
                  System Settings
                </ModalTitle>
                <CloseButton onClick={handleCloseSettings}>
                  ×
                </CloseButton>
              </ModalHeader>
              
              <ModalBody>
                <SettingSection>
                  <SettingTitle>Detection Thresholds</SettingTitle>
                  <SettingItem>
                    <SettingLabel>Bot Detection Threshold</SettingLabel>
                    <SettingValue>70%</SettingValue>
                  </SettingItem>
                  <SettingItem>
                    <SettingLabel>Block Threshold</SettingLabel>
                    <SettingValue>90%</SettingValue>
                  </SettingItem>
                </SettingSection>

                <SettingSection>
                  <SettingTitle>System Configuration</SettingTitle>
                  <SettingItem>
                    <SettingLabel>Auto Refresh Interval</SettingLabel>
                    <SettingValue>5 seconds</SettingValue>
                  </SettingItem>
                  <SettingItem>
                    <SettingLabel>Session Timeout</SettingLabel>
                    <SettingValue>30 minutes</SettingValue>
                  </SettingItem>
                </SettingSection>

                <SettingSection>
                  <SettingTitle>Monitoring</SettingTitle>
                  <SettingItem>
                    <SettingLabel>Real-time Tracking</SettingLabel>
                    <ToggleSwitch>
                      <ToggleInput type="checkbox" defaultChecked />
                      <ToggleSlider />
                    </ToggleSwitch>
                  </SettingItem>
                  <SettingItem>
                    <SettingLabel>Alert Notifications</SettingLabel>
                    <ToggleSwitch>
                      <ToggleInput type="checkbox" defaultChecked />
                      <ToggleSlider />
                    </ToggleSwitch>
                  </SettingItem>
                </SettingSection>
              </ModalBody>

              <ModalFooter>
                <SaveButton onClick={handleCloseSettings}>
                  Save Settings
                </SaveButton>
                <CancelButton onClick={handleCloseSettings}>
                  Cancel
                </CancelButton>
              </ModalFooter>
            </ModalContent>
          </ModalOverlay>
        )}
      </AnimatePresence>

      {/* Backup Modal */}
      <AnimatePresence>
        {showBackupModal && (
          <ModalOverlay
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBackupModal(false)}
          >
            <ModalContent
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <ModalHeader>
                <ModalTitle>
                  <Database size={20} style={{ marginRight: 8 }} />
                  Backup & Restore
                </ModalTitle>
                <CloseButton onClick={() => setShowBackupModal(false)}>
                  ×
                </CloseButton>
              </ModalHeader>
              
              <ModalBody>
                <SettingSection>
                  <SettingTitle>Available Backups</SettingTitle>
                  {backups.length === 0 ? (
                    <div style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '20px' }}>
                      No backups available. Create a backup first.
                    </div>
                  ) : (
                    backups.map((backup) => (
                      <div key={backup.name} style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        padding: '12px',
                        marginBottom: '8px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <div>
                          <div style={{ color: 'white', fontWeight: '600' }}>
                            {backup.name.replace('loginAttempts-backup-', '').replace('.json', '')}
                          </div>
                          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '12px' }}>
                            {new Date(backup.created).toLocaleString()} • {(backup.size / 1024).toFixed(1)} KB
                          </div>
                        </div>
                        <HeaderButton onClick={() => handleRestore(backup.name)} style={{ padding: '6px 12px', fontSize: '12px' }}>
                          <RefreshCw size={12} />
                          Restore
                        </HeaderButton>
                      </div>
                    ))
                  )}
                </SettingSection>

                <SettingSection>
                  <SettingTitle>Backup Actions</SettingTitle>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <HeaderButton onClick={handleBackup} style={{ flex: 1 }}>
                      <Database size={16} />
                      Create Backup
                    </HeaderButton>
                    <HeaderButton onClick={handleShowBackups} style={{ flex: 1 }}>
                      <RefreshCw size={16} />
                      Refresh List
                    </HeaderButton>
                  </div>
                </SettingSection>
              </ModalBody>

              <ModalFooter>
                <CancelButton onClick={() => setShowBackupModal(false)}>
                  Close
                </CancelButton>
              </ModalFooter>
            </ModalContent>
          </ModalOverlay>
        )}
      </AnimatePresence>
    </DashboardContainer>
  );
};

export default AdminDashboard;
