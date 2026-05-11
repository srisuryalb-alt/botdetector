import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styled from 'styled-components';
import { Shield, Lock, Mail, Activity, Cpu, Eye, EyeOff } from 'lucide-react';
import BehaviorTracker from '../services/BehaviorTracker';

const LoginContainer = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  z-index: 1;
`;

const LoginCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 24px;
  padding: 48px;
  width: 100%;
  max-width: 480px;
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

const Logo = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  margin-bottom: 16px;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.3);
`;

const Title = styled.h1`
  color: white;
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
`;

const Subtitle = styled.p`
  color: rgba(255, 255, 255, 0.8);
  font-size: 16px;
  margin-bottom: 0;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const InputGroup = styled.div`
  position: relative;
`;

const InputLabel = styled.label`
  display: block;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const InputIcon = styled.div`
  position: absolute;
  left: 16px;
  color: rgba(255, 255, 255, 0.6);
  display: flex;
  align-items: center;
  z-index: 1;
`;

const Input = styled.input`
  width: 100%;
  padding: 16px 16px 16px 48px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  color: white;
  font-size: 16px;
  transition: all 0.3s ease;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.5);
  }
  
  &:focus {
    outline: none;
    border-color: rgba(102, 126, 234, 0.6);
    background: rgba(255, 255, 255, 0.15);
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
  
  &[type="password"] {
    padding-right: 48px;
  }
`;

const PasswordToggle = styled.button`
  position: absolute;
  right: 16px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  transition: color 0.3s ease;
  
  &:hover {
    color: rgba(255, 255, 255, 0.9);
  }
`;

const LoginButton = styled(motion.button)`
  padding: 16px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 12px;
  color: white;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 8px 32px rgba(102, 126, 234, 0.3);
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 12px 40px rgba(102, 126, 234, 0.4);
  }
`;

const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 8px;
  margin-top: 16px;
`;

const StatusDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.active ? '#10b981' : '#6b7280'};
  animation: ${props => props.active ? 'pulse 2s infinite' : 'none'};
`;

const StatusText = styled.span`
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
`;

const TrackingInfo = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 24px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
`;

const TrackingItem = styled.div`
  text-align: center;
`;

const TrackingLabel = styled.div`
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  margin-bottom: 4px;
`;

const TrackingValue = styled.div`
  color: rgba(255, 255, 255, 0.9);
  font-size: 18px;
  font-weight: 600;
`;

const SecurityBadge = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 20px;
  margin: 0 auto 24px;
`;

const SecurityText = styled.span`
  color: rgba(255, 255, 255, 0.9);
  font-size: 12px;
  font-weight: 500;
`;

const LoginScreen = ({ onLoginSubmit, isAnalyzing }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [trackingStats, setTrackingStats] = useState({
    mouse: { events: 0, speed: 0 },
    typing: { events: 0, speed: 0 }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const stats = BehaviorTracker.getRealTimeStats();
      setTrackingStats({
        mouse: {
          events: stats.eventsCollected.mouse,
          speed: Math.round(stats.mouse.averageSpeed)
        },
        typing: {
          events: stats.eventsCollected.typing,
          speed: Math.round(stats.typing.typingSpeed)
        }
      });
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.email && formData.password) {
      onLoginSubmit(formData);
    }
  };

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <LoginContainer>
      <LoginCard
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Header>
          <Logo>
            <Shield size={32} color="white" />
          </Logo>
          <Title>Bot Detector</Title>
          <Subtitle>Advanced Behavioral Analysis Security</Subtitle>
        </Header>

        <SecurityBadge>
          <Activity size={16} color="rgba(255, 255, 255, 0.9)" />
          <SecurityText>Real-time Behavior Tracking Active</SecurityText>
        </SecurityBadge>

        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <InputLabel htmlFor="email">Email Address</InputLabel>
            <InputWrapper>
              <InputIcon>
                <Mail size={20} />
              </InputIcon>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={isAnalyzing}
              />
            </InputWrapper>
          </InputGroup>

          <InputGroup>
            <InputLabel htmlFor="password">Password</InputLabel>
            <InputWrapper>
              <InputIcon>
                <Lock size={20} />
              </InputIcon>
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={isAnalyzing}
              />
              <PasswordToggle
                type="button"
                onClick={togglePassword}
                disabled={isAnalyzing}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </PasswordToggle>
            </InputWrapper>
          </InputGroup>

          <LoginButton
            type="submit"
            disabled={isAnalyzing || !formData.email || !formData.password}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isAnalyzing ? (
              <>
                <Cpu size={20} style={{ marginRight: 8, animation: 'spin 1s linear infinite' }} />
                Analyzing Behavior...
              </>
            ) : (
              'Secure Login'
            )}
          </LoginButton>
        </Form>

        <StatusIndicator>
          <StatusDot active={true} />
          <StatusText>Behavioral Analysis Engine Active</StatusText>
        </StatusIndicator>

        <TrackingInfo>
          <TrackingItem>
            <TrackingLabel>Mouse Events</TrackingLabel>
            <TrackingValue>{trackingStats.mouse.events}</TrackingValue>
          </TrackingItem>
          <TrackingItem>
            <TrackingLabel>Typing Events</TrackingLabel>
            <TrackingValue>{trackingStats.typing.events}</TrackingValue>
          </TrackingItem>
          <TrackingItem>
            <TrackingLabel>Mouse Speed</TrackingLabel>
            <TrackingValue>{trackingStats.mouse.speed}</TrackingValue>
          </TrackingItem>
          <TrackingItem>
            <TrackingLabel>Typing WPM</TrackingLabel>
            <TrackingValue>{trackingStats.typing.speed}</TrackingValue>
          </TrackingItem>
        </TrackingInfo>
      </LoginCard>
    </LoginContainer>
  );
};

export default LoginScreen;
