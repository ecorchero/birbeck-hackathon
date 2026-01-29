import React, { useState, useEffect, useRef } from 'react';
import type { TestResult } from '../types';

interface StroopPopGameProps {
  onComplete: (result: TestResult) => void;
  params: any;
}

const StroopPopGame: React.FC<StroopPopGameProps> = ({ onComplete, params }) => {
  const [currentTrial, setCurrentTrial] = useState(0);
  const [word, setWord] = useState('');
  const [inkColor, setInkColor] = useState('red');
  const [userAnswers, setUserAnswers] = useState<Array<{ correct: boolean; responseTime: number }>>([]);
  const [isShowingStimulus, setIsShowingStimulus] = useState(false);
  const [canRespond, setCanRespond] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  
  const { trials = 10, stimulusDuration = 1000, responseTimeout = 3000 } = params;
  
  const colors = ['red', 'blue', 'green', 'yellow'];
  const colorMap = {
    red: '#e74c3c',
    blue: '#3498db',
    green: '#27ae60',
    yellow: '#f1c40f'
  };
  
  const trialData = useRef<Array<{ word: string; inkColor: string }>>([]);

  useEffect(() => {
    generateTrials();
    setTimeout(() => {
      showNextTrial();
    }, 1000);
  }, []);

  const generateTrials = () => {
    const trialsArray = [];
    for (let i = 0; i < trials; i++) {
      const word = colors[Math.floor(Math.random() * colors.length)];
      let inkColor = colors[Math.floor(Math.random() * colors.length)];
      
      // Ensure 60% incongruent trials for better challenge
      if (Math.random() < 0.6 || word === inkColor) {
        while (inkColor === word) {
          inkColor = colors[Math.floor(Math.random() * colors.length)];
        }
      }
      
      trialsArray.push({ word, inkColor });
    }
    trialData.current = trialsArray;
  };

  const showNextTrial = () => {
    if (currentTrial >= trials) {
      endGame();
      return;
    }
    
    const trial = trialData.current[currentTrial];
    setWord(trial.word);
    setInkColor(trial.inkColor);
    setIsShowingStimulus(true);
    setCanRespond(false);
    setFeedback(null);
    
    // Show stimulus for brief period, then allow response
    setTimeout(() => {
      setIsShowingStimulus(false);
      setCanRespond(true);
      setStartTime(Date.now());
      
      // Auto-timeout after responseTimeout
      setTimeout(() => {
        if (canRespond) {
          handleColorSelection('timeout');
        }
      }, responseTimeout);
    }, stimulusDuration);
  };

  const handleColorSelection = (selectedColor: string) => {
    if (!canRespond) return;
    
    const responseTime = Date.now() - startTime;
    const correct = selectedColor === inkColor;
    
    setUserAnswers(prev => [...prev, { correct, responseTime }]);
    setCanRespond(false);
    setFeedback(correct ? 'correct' : 'incorrect');
    
    setTimeout(() => {
      setCurrentTrial(prev => prev + 1);
      showNextTrial();
    }, 1000);
  };

  const endGame = () => {
    const correctAnswers = userAnswers.filter(answer => answer.correct).length;
    const accuracy = userAnswers.length > 0 ? (correctAnswers / userAnswers.length) * 100 : 0;
    const avgResponseTime = userAnswers.length > 0 
      ? userAnswers.reduce((sum, answer) => sum + answer.responseTime, 0) / userAnswers.length 
      : 999999;
    
    const score = calculateScore(accuracy, avgResponseTime);
    
    const redFlags = [];
    if (accuracy < 70) redFlags.push('Low Stroop accuracy');
    if (avgResponseTime > 2000) redFlags.push('Slow Stroop response');
    if (accuracy < 50) redFlags.push('Very poor Stroop performance');
    
    onComplete({
      testId: 'stroopPop',
      score,
      metadata: {
        accuracy,
        avgResponseTime,
        correctAnswers,
        totalTrials: userAnswers.length
      },
      redFlags
    });
  };

  const calculateScore = (accuracy: number, avgResponseTime: number): number => {
    let score = 100;
    
    // Accuracy component
    if (accuracy < 100) {
      score -= (100 - accuracy) * 0.8;
    }
    
    // Response time component (ideal: under 1500ms)
    if (avgResponseTime > 1500) {
      score -= Math.min(20, (avgResponseTime - 1500) / 50);
    }
    
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  return (
    <div style={{ height: '100%', background: '#2c3e50', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px', textAlign: 'center', color: 'white' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Stroop Color Test</h2>
        <p style={{ fontSize: '16px', opacity: 0.8 }}>Tap the INK color, not the word!</p>
      </div>
      
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px'
      }}>
        <div style={{ 
          textAlign: 'center',
          marginBottom: '30px',
          color: 'white',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          Trial {currentTrial + 1} of {trials}
        </div>
        
        <div style={{ 
          minHeight: '200px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: '40px'
        }}>
          {isShowingStimulus && (
            <div style={{
              fontSize: '48px',
              fontWeight: 'bold',
              color: colorMap[inkColor as keyof typeof colorMap],
              marginBottom: '20px'
            }}>
              {word.toUpperCase()}
            </div>
          )}
          
          {!isShowingStimulus && canRespond && (
            <div style={{ 
              textAlign: 'center',
              color: 'white',
              fontSize: '24px',
              marginBottom: '20px'
            }}>
              What color was the ink?
            </div>
          )}
          
          {feedback && (
            <div
              style={{
                padding: '16px 24px',
                borderRadius: '8px',
                marginBottom: '20px',
                backgroundColor: feedback === 'correct' ? '#27ae60' : '#e74c3c',
                color: 'white',
                fontSize: '18px',
                fontWeight: 'bold'
              }}
            >
              {feedback === 'correct' ? '✓ Correct!' : '✗ Incorrect'}
            </div>
          )}
        </div>
        
        {canRespond && (
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            justifyContent: 'center',
            gap: '15px',
            width: '100%',
            maxWidth: '400px'
          }}>
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => handleColorSelection(color)}
                style={{
                  padding: '15px 20px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: colorMap[color as keyof typeof colorMap],
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  cursor: 'pointer',
                  minWidth: '80px',
                  touchAction: 'manipulation'
                }}
              >
                {color.toUpperCase()}
              </button>
            ))}
          </div>
        )}
        
        <div style={{ 
          marginTop: '30px',
          textAlign: 'center',
          color: 'white',
          fontSize: '16px'
        }}>
          Correct: {userAnswers.filter(a => a.correct).length} / {userAnswers.length}
        </div>
      </div>
    </div>
  );
};

export default StroopPopGame;