import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  Activity,
  TrendingUp,
  User,
  Bot,
  ArrowLeft
} from 'lucide-react';

const ResultContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  z-index: 1;
`;

const ResultCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  padding: 48px;
  width: 100%;
  max-width: 600px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  
  @media (max-width: 640px) {
    padding: 32px 24px;
    margin: 16px;
  }
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const Title = styled.h1`
  color: white;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Subtitle = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 18px;
  margin-bottom: 0;
`;

const ScoreMeter = styled.div`
  position: relative;
  width: 280px;
  height: 280px;
  margin: 0 auto 40px;
`;

const ScoreCircle = styled.svg`
  transform: rotate(-90deg);
  width: 100%;
  height: 100%;
`;

const ScoreBackground = styled.circle`
  fill: none;
  stroke: rgba(255, 255, 255, 0.1);
  stroke-width: 20;
`;

const ScoreProgress = styled.circle`
  fill: none;
  stroke: ${props => props.color};
  stroke-width: 20;
  stroke-linecap: round;
  transition: stroke-dashoffset 1.5s ease-in-out;
`;

const ScoreContent = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
`;

const ScoreNumber = styled.div`
  font-size: 48px;
  font-weight: 700;
  color: white;
  margin-bottom: 8px;
`;

const ScoreLabel = styled.div`
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  font-weight: 500;
`;

const StatusCard = styled.div`
  background: ${props => props.status === 'HUMAN' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'};
  border: 1px solid ${props => props.status === 'HUMAN' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'};
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 32px;
  text-align: center;
`;

const StatusIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: ${props => props.status === 'HUMAN' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'};
  border-radius: 50%;
  margin-bottom: 16px;
`;

const StatusTitle = styled.h2`
  color: ${props => props.status === 'HUMAN' ? '#10b981' : '#ef4444'};
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px;
`;

const StatusDescription = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  margin-bottom: 0;
`;

const ActionCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 24px;
  margin-bottom: 32px;
`;

const ActionTitle = styled.h3`
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
`;

const ActionButton = styled(motion.button)`
  flex: 1;
  min-width: 140px;
  padding: 12px 20px;
  background: ${props => props.variant === 'primary' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'rgba(255, 255, 255, 0.1)'};
  border: 1px solid ${props => props.variant === 'primary' ? 'rgba(102, 126, 234, 0.3)' : 'rgba(255, 255, 255, 0.2)'};
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
  }
`;

const MetricsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 32px;
`;

const MetricCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
`;

const MetricIcon = styled.div`
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 8px;
`;

const MetricValue = styled.div`
  color: white;
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
`;

const MetricLabel = styled.div`
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
`;

const BackButton = styled(motion.button)`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin: 0 auto;
  
  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateY(-2px);
  }
`;

const ResultScreen = ({ result, onReset }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    // Animate score from 0 to final value
    const timer = setTimeout(() => {
      setAnimatedScore(result?.botProbability || 23);
    }, 500);

    return () => clearTimeout(timer);
  }, [result]);

  const getStatusColor = (score) => {
    if (score < 30) return '#10b981'; // Green
    if (score < 70) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const getStatus = (score) => {
    if (score < 30) return 'HUMAN';
    if (score < 70) return 'SUSPICIOUS';
    return 'BOT';
  };

  const score = result?.botProbability || 23;
  const status = result?.status || getStatus(score);
  const responseTime = result?.responseTime || 1250;
  const circumference = 2 * Math.PI * 120; // radius = 120
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  return (
    <ResultContainer>
      <ResultCard
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <Header>
          <Title>Analysis Complete</Title>
          <Subtitle>Behavioral Security Assessment Results</Subtitle>
        </Header>

        <ScoreMeter>
          <ScoreCircle>
            <ScoreBackground
              cx="140"
              cy="140"
              r="120"
            />
            <ScoreProgress
              cx="140"
              cy="140"
              r="120"
              color={getStatusColor(score)}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </ScoreCircle>
          <ScoreContent>
            <ScoreNumber>{animatedScore}%</ScoreNumber>
            <ScoreLabel>Bot Probability</ScoreLabel>
          </ScoreContent>
        </ScoreMeter>

        <StatusCard status={status}>
          <StatusIcon status={status}>
            {status === 'HUMAN' ? (
              <CheckCircle size={24} color="#10b981" />
            ) : status === 'SUSPICIOUS' ? (
              <AlertTriangle size={24} color="#f59e0b" />
            ) : (
              <XCircle size={24} color="#ef4444" />
            )}
          </StatusIcon>
          <StatusTitle status={status}>
            {status === 'HUMAN' ? 'Human Detected' : status === 'SUSPICIOUS' ? 'Suspicious Activity' : 'Bot Detected'}
          </StatusTitle>
          <StatusDescription>
            {status === 'HUMAN' 
              ? 'Login behavior appears to be from a legitimate human user'
              : status === 'SUSPICIOUS'
              ? 'Unusual patterns detected - additional verification recommended'
              : 'Automated bot behavior detected - login blocked'
            }
          </StatusDescription>
        </StatusCard>

        <MetricsGrid>
          <MetricCard>
            <MetricIcon>
              <Clock size={20} />
            </MetricIcon>
            <MetricValue>{responseTime}ms</MetricValue>
            <MetricLabel>Response Time</MetricLabel>
          </MetricCard>
          <MetricCard>
            <MetricIcon>
              <Activity size={20} />
            </MetricIcon>
            <MetricValue>{status}</MetricValue>
            <MetricLabel>Final Status</MetricLabel>
          </MetricCard>
          <MetricCard>
            <MetricIcon>
              <TrendingUp size={20} />
            </MetricIcon>
            <MetricValue>{Math.round(100 - score)}%</MetricValue>
            <MetricLabel>Human Confidence</MetricLabel>
          </MetricCard>
          <MetricCard>
            <MetricIcon>
              <Shield size={20} />
            </MetricIcon>
            <MetricValue>High</MetricValue>
            <MetricLabel>Security Level</MetricLabel>
          </MetricCard>
        </MetricsGrid>

        <ActionCard>
          <ActionTitle>Recommended Action</ActionTitle>
          <ActionButtons>
            <ActionButton 
              variant="primary"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CheckCircle size={16} />
              Allow Login
            </ActionButton>
            <ActionButton 
              variant="secondary"
              disabled
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <XCircle size={16} />
              Block Login
            </ActionButton>
            <ActionButton 
              variant="secondary"
              disabled
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <AlertTriangle size={16} />
              Step-up Verification
            </ActionButton>
          </ActionButtons>
        </ActionCard>

        <BackButton
          onClick={onReset}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft size={16} />
          Test Again
        </BackButton>
      </ResultCard>
    </ResultContainer>
  );
};

export default ResultScreen;
