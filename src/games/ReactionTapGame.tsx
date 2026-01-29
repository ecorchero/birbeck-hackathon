import React, { useState, useEffect, useRef } from 'react';
import type { TestResult } from '../types';

interface ReactionTapGameProps {
  onComplete: (result: TestResult) => void;
  params: any;
}

const ReactionTapGame: React.FC<ReactionTapGameProps> = ({ onComplete, params }) => {
  const [currentRound, setCurrentRound] = useState(0);
  const [isTargetActive, setIsTargetActive] = useState(false);
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [falseTaps, setFalseTaps] = useState(0);
  const [isWaiting, setIsWaiting] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [showFeedback, setShowFeedback] = useState<'success' | 'fail' | null>(null);
  
  const startTimeRef = useRef<number>(0);
  const timeoutRef = useRef<number>(0);
  const waitTimeoutRef = useRef<number>(0);
  
  const { totalRounds = 8, fakeOutRounds = 2, minWaitTime = 1000, maxWaitTime = 3000, targetDuration = 2000 } = params;
  const rounds = useRef<Array<{ isFake: boolean; waitTime: number }>>([]);

  useEffect(() => {
    if (!gameStarted) {
      startGame();
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
    };
  }, []);

  const startGame = () => {
    setGameStarted(true);
    const generatedRounds = generateRounds();
    rounds.current = generatedRounds;
    startNextRound();
  };

  const generateRounds = () => {
    const roundArray = [];
    const fakeIndices = new Set<number>();
    
    while (fakeIndices.size < fakeOutRounds) {
      fakeIndices.add(Math.floor(Math.random() * totalRounds));
    }
    
    for (let i = 0; i < totalRounds; i++) {
      const isFake = fakeIndices.has(i);
      roundArray.push({
        isFake,
        waitTime: isFake 
          ? Math.random() * (maxWaitTime - minWaitTime) + minWaitTime
          : Math.random() * (maxWaitTime - minWaitTime) + minWaitTime
      });
    }
    
    return roundArray;
  };

  const startNextRound = () => {
    if (currentRound >= totalRounds) {
      endGame();
      return;
    }
    
    const round = rounds.current[currentRound];
    setIsWaiting(true);
    setIsTargetActive(false);
    setShowFeedback(null);
    
    waitTimeoutRef.current = setTimeout(() => {
      if (round.isFake) {
        // Fake out - no target appears, just move to next round after a delay
        setIsWaiting(false);
        setTimeout(() => {
          setCurrentRound(prev => prev + 1);
          startNextRound();
        }, 2000);
      } else {
        // Real target appears
        setIsWaiting(false);
        setIsTargetActive(true);
        startTimeRef.current = Date.now();
        
        timeoutRef.current = setTimeout(() => {
          // Target disappeared without tap - record as missed
          setIsTargetActive(false);
          setShowFeedback('fail');
          setTimeout(() => {
            setCurrentRound(prev => prev + 1);
            startNextRound();
          }, 1000);
        }, targetDuration);
      }
    }, round.waitTime);
  };

  const handleTargetTap = () => {
    if (!isTargetActive) return;
    
    const reactionTime = Date.now() - startTimeRef.current;
    setReactionTimes(prev => [...prev, reactionTime]);
    setIsTargetActive(false);
    setShowFeedback('success');
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    setTimeout(() => {
      setCurrentRound(prev => prev + 1);
      startNextRound();
    }, 800);
  };

  const handleScreenTap = () => {
    if (isWaiting || isTargetActive) {
      if (isWaiting) {
        setFalseTaps(prev => prev + 1);
        setShowFeedback('fail');
        
        setTimeout(() => {
          setShowFeedback(null);
        }, 500);
      }
    }
  };

  const endGame = () => {
    const avgReactionTime = reactionTimes.length > 0 
      ? reactionTimes.reduce((sum, time) => sum + time, 0) / reactionTimes.length 
      : 999999;
    
    const score = calculateScore(avgReactionTime, falseTaps, reactionTimes.length);
    
    const redFlags = [];
    if (avgReactionTime > 800) redFlags.push('Slow reaction time');
    if (falseTaps >= 2) redFlags.push('Multiple false taps');
    if (reactionTimes.length < totalRounds - fakeOutRounds - 1) redFlags.push('Missed targets');
    
    onComplete({
      testId: 'reactionTap',
      score,
      metadata: {
        avgReactionTime,
        falseTaps,
        successfulTaps: reactionTimes.length,
        totalTargets: totalRounds - fakeOutRounds
      },
      redFlags
    });
  };

  const calculateScore = (avgReactionTime: number, falseTaps: number, successfulTaps: number): number => {
    let score = 100;
    
    // Reaction time component (ideal: 200-400ms)
    if (avgReactionTime < 200) {
      score -= 10; // Too fast might be anticipation
    } else if (avgReactionTime > 400) {
      score -= Math.min(40, (avgReactionTime - 400) / 20);
    }
    
    // False taps penalty
    score -= falseTaps * 15;
    
    // Missed targets penalty
    const missedTargets = (totalRounds - fakeOutRounds) - successfulTaps;
    score -= missedTargets * 20;
    
    return Math.max(0, Math.min(100, score));
  };

  return (
    <div style={{ 
      height: '100%', 
      background: '#2c3e50', 
      display: 'flex', 
      flexDirection: 'column',
      touchAction: 'none'
    }}>
      <div style={{ padding: '20px', textAlign: 'center', color: 'white' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Reaction Tap</h2>
        <p style={{ fontSize: '16px', opacity: 0.8 }}>Tap when target turns green!</p>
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
          display: 'flex', 
          justifyContent: 'space-between', 
          width: '100%', 
          maxWidth: '400px',
          marginBottom: '40px',
          color: 'white',
          fontSize: '18px',
          fontWeight: 'bold'
        }}>
          <span>Round: {currentRound + 1} / {totalRounds}</span>
          <span>False Taps: {falseTaps}</span>
        </div>
        
        <div style={{ position: 'relative', minHeight: '200px' }}>
          <div
            onClick={handleTargetTap}
            onTouchStart={handleTargetTap}
            style={{
              width: '200px',
              height: '200px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isTargetActive ? 'pointer' : 'default',
              backgroundColor: isWaiting ? '#e74c3c' : isTargetActive ? '#27ae60' : '#95a5a6',
              transition: 'background-color 0.2s ease',
              fontSize: '24px',
              fontWeight: 'bold',
              color: 'white',
              userSelect: 'none',
              WebkitUserSelect: 'none',
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            {isWaiting ? 'WAIT...' : isTargetActive ? 'TAP NOW!' : 'TOO SLOW'}
          </div>
          
          {showFeedback && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: showFeedback === 'success' ? 'rgba(39, 174, 96, 0.8)' : 'rgba(231, 76, 60, 0.8)',
                fontSize: '48px',
                fontWeight: 'bold',
                color: 'white',
                pointerEvents: 'none'
              }}
            >
              {showFeedback === 'success' ? '✓' : '✗'}
            </div>
          )}
        </div>
      </div>
      
      <div 
        style={{ 
          position: 'absolute', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0,
          touchAction: 'none'
        }}
        onClick={handleScreenTap}
        onTouchStart={handleScreenTap}
      />
    </div>
  );
};

export default ReactionTapGame;