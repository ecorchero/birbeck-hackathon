import React, { useState, useEffect } from 'react';
import type { TestResult } from '../types';

interface MemoryBlinkGameProps {
  onComplete: (result: TestResult) => void;
  params: any;
}

const MemoryBlinkGame: React.FC<MemoryBlinkGameProps> = ({ onComplete, params }) => {
  const [gamePhase, setGamePhase] = useState<'showing' | 'memorize' | 'answering' | 'feedback'>('memorize');
  const [currentRound, setCurrentRound] = useState(0);
  const [iconsToShow, setIconsToShow] = useState<string[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [answers, setAnswers] = useState<Array<{ correct: boolean; responseTime: number }>>([]);
  const [startTime, setStartTime] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  
  const { iconsToRemember = 5, displayTime = 2000, optionsToShow = 8, rounds = 6 } = params;
  
  const icons = ['🌟', '🎯', '🔥', '💎', '🚀', '🎨', '🎵', '⚡', '🌈', '🎪', '🎭', '🎸', '🎺', '🥁', '🎻'];

  useEffect(() => {
    startNewRound();
  }, [currentRound]);

  const startNewRound = () => {
    if (currentRound >= rounds) {
      endGame();
      return;
    }
    
    // Generate random icons for this round
    const shuffled = [...icons].sort(() => Math.random() - 0.5);
    const roundIcons = shuffled.slice(0, iconsToRemember);
    setIconsToShow(roundIcons);
    
    // Create options (correct + distractors)
    const distractors = shuffled.slice(iconsToRemember, iconsToRemember + optionsToShow - 1);
    const allOptions = [...roundIcons, ...distractors].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
    
    setSelectedAnswer('');
    setFeedback(null);
    setGamePhase('showing');
    
    // Show icons briefly
    setTimeout(() => {
      setGamePhase('memorize');
      
      // Then show answer options
      setTimeout(() => {
        setGamePhase('answering');
        setStartTime(Date.now());
      }, 1000);
    }, displayTime);
  };

  const handleAnswerSelect = (icon: string) => {
    if (gamePhase !== 'answering') return;
    
    const responseTime = Date.now() - startTime;
    setSelectedAnswer(icon);
    
    // Check if answer is correct (was one of the shown icons)
    const correct = iconsToShow.includes(icon);
    setAnswers(prev => [...prev, { correct, responseTime }]);
    setFeedback(correct ? 'correct' : 'incorrect');
    setGamePhase('feedback');
    
    setTimeout(() => {
      setCurrentRound(prev => prev + 1);
    }, 1500);
  };

  const endGame = () => {
    const correctAnswers = answers.filter(answer => answer.correct).length;
    const accuracy = answers.length > 0 ? (correctAnswers / answers.length) * 100 : 0;
    const avgResponseTime = answers.length > 0 
      ? answers.reduce((sum, answer) => sum + answer.responseTime, 0) / answers.length 
      : 999999;
    
    const score = calculateScore(accuracy, avgResponseTime);
    
    const redFlags = [];
    if (accuracy < 60) redFlags.push('Poor memory recall');
    if (avgResponseTime > 5000) redFlags.push('Slow memory responses');
    if (accuracy < 40) redFlags.push('Very poor memory performance');
    
    onComplete({
      testId: 'memoryBlink',
      score,
      metadata: {
        accuracy,
        avgResponseTime,
        correctAnswers,
        totalRounds: answers.length,
        iconsToRemember
      },
      redFlags
    });
  };

  const calculateScore = (accuracy: number, avgResponseTime: number): number => {
    let score = 100;
    
    // Accuracy is most important for memory
    if (accuracy < 100) {
      score -= (100 - accuracy) * 0.8;
    }
    
    // Response time component
    if (avgResponseTime > 3000) {
      score -= Math.min(20, (avgResponseTime - 3000) / 100);
    }
    
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  return (
    <div style={{ height: '100%', background: '#2c3e50', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px', textAlign: 'center', color: 'white' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Memory Blink</h2>
        <p style={{ fontSize: '16px', opacity: 0.8 }}>
          {gamePhase === 'showing' ? 'Remember these icons!' : 
           gamePhase === 'memorize' ? 'Get ready...' :
           gamePhase === 'answering' ? 'Which icon was shown?' : ''}
        </p>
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
          Round {currentRound + 1} of {rounds}
        </div>
        
        {gamePhase === 'showing' && (
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            justifyContent: 'center',
            gap: '20px',
            maxWidth: '400px'
          }}>
            {iconsToShow.map((icon, index) => (
              <div
                key={index}
                style={{
                  fontSize: '48px',
                  animation: 'pulse 1s ease-in-out infinite',
                  animationDelay: `${index * 0.1}s`
                }}
              >
                {icon}
              </div>
            ))}
          </div>
        )}
        
        {gamePhase === 'memorize' && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '36px', marginBottom: '20px' }}>🧠</div>
            <div style={{ fontSize: '18px', color: '#bdc3c7' }}>Get ready to answer...</div>
          </div>
        )}
        
        {gamePhase === 'answering' && (
          <div style={{ width: '100%', maxWidth: '500px' }}>
            <div style={{ 
              textAlign: 'center',
              marginBottom: '30px',
              color: 'white',
              fontSize: '20px'
            }}>
              Which icon was shown?
            </div>
            
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '15px',
              justifyItems: 'center'
            }}>
              {options.map((icon, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(icon)}
                  style={{
                    fontSize: '36px',
                    padding: '20px',
                    borderRadius: '12px',
                    border: selectedAnswer === icon ? '3px solid #3498db' : '3px solid transparent',
                    backgroundColor: '#34495e',
                    cursor: 'pointer',
                    touchAction: 'manipulation',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#4a5f7a';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#34495e';
                  }}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {gamePhase === 'feedback' && (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                padding: '20px 30px',
                borderRadius: '12px',
                marginBottom: '20px',
                backgroundColor: feedback === 'correct' ? '#27ae60' : '#e74c3c',
                color: 'white',
                fontSize: '20px',
                fontWeight: 'bold'
              }}
            >
              {feedback === 'correct' ? '✓ Correct!' : '✗ Incorrect'}
            </div>
            
            {feedback === 'incorrect' && (
              <div style={{ color: 'white', fontSize: '16px', marginBottom: '20px' }}>
                The icons were: {iconsToShow.join(' ')}
              </div>
            )}
          </div>
        )}
        
        <div style={{ 
          marginTop: '30px',
          textAlign: 'center',
          color: 'white',
          fontSize: '16px'
        }}>
          Correct: {answers.filter(a => a.correct).length} / {answers.length}
        </div>
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
    </div>
  );
};

export default MemoryBlinkGame;