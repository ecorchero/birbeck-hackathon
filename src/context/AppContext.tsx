import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { SessionData, TestResult, GameType } from '../types';
import { generateSeed, selectRandomTests, generateTestParameters } from '../utils/randomization';
import { calculateImpairmentScore } from '../utils/scoring';

interface AppContextType {
  currentSession: SessionData | null;
  userAdmittedConsumption: boolean;
  setUserAdmittedConsumption: (value: boolean) => void;
  sessionHistory: SessionData[];
  clearHistory: () => void;
  
  // Session management
  startNewSession: () => void;
  addTestResult: (result: TestResult) => void;
  completeSession: () => void;
  
  // Game state
  currentTestIndex: number;
  currentTest: GameType | null;
  testParameters: any;
  isSessionActive: boolean;
  
  // Navigation state
  navigationState: 'home' | 'game' | 'results' | 'disclaimer';
  setNavigationState: (state: 'home' | 'game' | 'results' | 'disclaimer') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [currentSession, setCurrentSession] = useState<SessionData | null>(null);
  const [userAdmittedConsumption, setUserAdmittedConsumption] = useState(false);
  const [sessionHistory, setSessionHistory] = useState<SessionData[]>([]);
  const [currentTestIndex, setCurrentTestIndex] = useState(0);
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [navigationState, setNavigationState] = useState<'home' | 'game' | 'results' | 'disclaimer'>('home');

  // Load history from localStorage on mount
  React.useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('no-drive-check-history');
      if (savedHistory) {
        setSessionHistory(JSON.parse(savedHistory));
      }
    } catch (error) {
      console.warn('Failed to load session history:', error);
    }
  }, []);

  // Save history to localStorage whenever it changes
  React.useEffect(() => {
    try {
      localStorage.setItem('no-drive-check-history', JSON.stringify(sessionHistory));
    } catch (error) {
      console.warn('Failed to save session history:', error);
    }
  }, [sessionHistory]);

  const availableTests: GameType[] = ['waveTrace', 'reactionTap', 'stroopPop', 'quickMath', 'memoryBlink', 'pointerMaze'];

  const startNewSession = () => {
    const seed = generateSeed();
    const testCount = Math.floor(Math.random() * 3) + 3; // 3-5 tests
    const selectedTests = selectRandomTests(availableTests, testCount, seed);
    
    const newSession: SessionData = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      testResults: [],
      compositeScore: 0,
      userAdmittedConsumption,
      testSequence: selectedTests,
      outcome: 'inconclusive' // Will be set when completed
    };
    
    setCurrentSession(newSession);
    setCurrentTestIndex(0);
    setIsSessionActive(true);
    setNavigationState('game');
  };

  const addTestResult = (result: TestResult) => {
    if (!currentSession) return;
    
    const updatedSession = {
      ...currentSession,
      testResults: [...currentSession.testResults, result]
    };
    
    // Calculate composite score
    const compositeScore = updatedSession.testResults.reduce((sum, test) => sum + test.score, 0) / updatedSession.testResults.length;
    updatedSession.compositeScore = compositeScore;
    
    setCurrentSession(updatedSession);
    setCurrentTestIndex(prev => prev + 1);
  };

  const completeSession = () => {
    if (!currentSession) return;
    
    const { outcome } = calculateImpairmentScore(currentSession);
    const completedSession: SessionData = {
      ...currentSession,
      outcome
    };
    
    setSessionHistory(prev => [...prev, completedSession]);
    setCurrentSession(null);
    setCurrentTestIndex(0);
    setIsSessionActive(false);
    setNavigationState('results');
  };

  const clearHistory = () => {
    setSessionHistory([]);
    try {
      localStorage.removeItem('no-drive-check-history');
    } catch (error) {
      console.warn('Failed to clear session history:', error);
    }
  };

  const currentTest = currentSession && isSessionActive 
    ? currentSession.testSequence[currentTestIndex] as GameType
    : null;

  const testParameters = currentTest && currentSession
    ? generateTestParameters(currentTest, currentSession.id + currentTestIndex)
    : null;

  return (
    <AppContext.Provider
      value={{
        currentSession,
        userAdmittedConsumption,
        setUserAdmittedConsumption,
        sessionHistory,
        clearHistory,
        startNewSession,
        addTestResult,
        completeSession,
        currentTestIndex,
        currentTest,
        testParameters,
        isSessionActive,
        navigationState,
        setNavigationState
      }}
    >
      {children}
    </AppContext.Provider>
  );
};