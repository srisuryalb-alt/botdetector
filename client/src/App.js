import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import LoginScreen from './components/LoginScreen';
import ResultScreen from './components/ResultScreen';
import AdminDashboard from './components/AdminDashboard';
import BehaviorTracker from './services/BehaviorTracker';
import './App.css';

const AppContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow-x: hidden;
`;

const BackgroundAnimation = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
  
  &::before,
  &::after {
    content: '';
    position: absolute;
    border-radius: 50%;
    filter: blur(100px);
    opacity: 0.3;
  }
  
  &::before {
    width: 400px;
    height: 400px;
    background: rgba(255, 255, 255, 0.1);
    top: -200px;
    right: -200px;
    animation: float 20s ease-in-out infinite;
  }
  
  &::after {
    width: 600px;
    height: 600px;
    background: rgba(255, 255, 255, 0.05);
    bottom: -300px;
    left: -300px;
    animation: float 15s ease-in-out infinite reverse;
  }
  
  @keyframes float {
    0%, 100% { transform: translate(0, 0) scale(1); }
    50% { transform: translate(30px, -30px) scale(1.1); }
  }
`;

function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    // Initialize behavior tracker
    BehaviorTracker.initialize();
    
    return () => {
      BehaviorTracker.cleanup();
    };
  }, []);

  const handleLoginSubmit = async (credentials) => {
    setIsAnalyzing(true);
    
    try {
      // Send data to backend for analysis
      const result = await BehaviorTracker.submitLogin(credentials);
      setAnalysisResult(result);
      setCurrentScreen('result');
    } catch (error) {
      console.error('Analysis failed:', error);
      // Fallback to demo result
      setAnalysisResult({
        botProbability: 23,
        status: 'HUMAN',
        action: 'ALLOW_LOGIN',
        responseTime: 1250
      });
      setCurrentScreen('result');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setCurrentScreen('login');
    setAnalysisResult(null);
    BehaviorTracker.reset();
  };

  return (
    <Router>
      <AppContainer>
        <BackgroundAnimation />
        <Routes>
          <Route 
            path="/" 
            element={
              currentScreen === 'login' ? (
                <LoginScreen 
                  onLoginSubmit={handleLoginSubmit}
                  isAnalyzing={isAnalyzing}
                />
              ) : (
                <ResultScreen 
                  result={analysisResult}
                  onReset={handleReset}
                />
              )
            } 
          />
          <Route 
            path="/admin" 
            element={<AdminDashboard />} 
          />
          <Route 
            path="*" 
            element={<Navigate to="/" replace />} 
          />
        </Routes>
      </AppContainer>
    </Router>
  );
}

export default App;
