import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import WaveTraceGame from '../games/WaveTraceGame';
import ReactionTapGame from '../games/ReactionTapGame';
import StroopPopGame from '../games/StroopPopGame';
import QuickMathGame from '../games/QuickMathGame';
import MemoryBlinkGame from '../games/MemoryBlinkGame';
import PointerMazeGame from '../games/PointerMazeGame';

const GameScreen: React.FC = () => {
  const { 
    currentTest, 
    testParameters, 
    currentTestIndex, 
    currentSession,
    addTestResult, 
    completeSession 
  } = useApp();
  
  const [currentGameComponent, setCurrentGameComponent] = useState<React.ReactNode>(null);

  const handleTestComplete = (result: any) => {
    addTestResult(result);
    
    // Move to next test or complete session
    if (currentSession && currentTestIndex < currentSession.testSequence.length - 1) {
      // Next test will be rendered automatically due to state change
    } else {
      // Session complete
      setTimeout(() => completeSession(), 1000);
    }
  };

  useEffect(() => {
    if (!currentTest || !testParameters) return;

    switch (currentTest) {
      case 'waveTrace':
        setCurrentGameComponent(
          <WaveTraceGame 
            onComplete={handleTestComplete} 
            params={testParameters} 
          />
        );
        break;
      case 'reactionTap':
        setCurrentGameComponent(
          <ReactionTapGame 
            onComplete={handleTestComplete} 
            params={testParameters} 
          />
        );
        break;
      case 'stroopPop':
        setCurrentGameComponent(
          <StroopPopGame 
            onComplete={handleTestComplete} 
            params={testParameters} 
          />
        );
        break;
      case 'quickMath':
        setCurrentGameComponent(
          <QuickMathGame 
            onComplete={handleTestComplete} 
            params={testParameters} 
          />
        );
        break;
      case 'memoryBlink':
        setCurrentGameComponent(
          <MemoryBlinkGame 
            onComplete={handleTestComplete} 
            params={testParameters} 
          />
        );
        break;
      case 'pointerMaze':
        setCurrentGameComponent(
          <PointerMazeGame 
            onComplete={handleTestComplete} 
            params={testParameters} 
          />
        );
        break;
      default:
        setCurrentGameComponent(<div>Game not found</div>);
    }
  }, [currentTest, testParameters]);

  if (!currentTest || !currentSession) {
    return (
      <div className="screen active">
        <div className="p-20 text-center">
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="screen active">
      {/* Safety Banner - Always Visible */}
      <div className="safety-banner">
        ⚠️ This is NOT a breathalyzer or medical device. If you drank any alcohol or feel unsure, do not drive.
      </div>

      {/* Progress Bar */}
      <div style={{ 
        background: '#ecf0f1', 
        height: '4px', 
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div
          style={{
            background: '#3498db',
            height: '100%',
            width: `${((currentTestIndex + 1) / currentSession.testSequence.length) * 100}%`,
            transition: 'width 0.3s ease'
          }}
        />
      </div>

      {/* Test Progress Info */}
      <div style={{ 
        padding: '12px 20px', 
        background: 'white', 
        borderBottom: '1px solid #ecf0f1',
        textAlign: 'center'
      }}>
        <span style={{ fontSize: '14px', color: '#7f8c8d' }}>
          Test {currentTestIndex + 1} of {currentSession.testSequence.length}
        </span>
      </div>

      {/* Game Container */}
      <div style={{ height: 'calc(100vh - 120px)', position: 'relative' }}>
        {currentGameComponent}
      </div>
    </div>
  );
};

export default GameScreen;