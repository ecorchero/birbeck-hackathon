import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { TestResult } from '../types';

interface WaveTraceGameProps {
  onComplete: (result: TestResult) => void;
  params: any;
}

const WaveTraceGame: React.FC<WaveTraceGameProps> = ({ onComplete, params }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [path, setPath] = useState<{ x: number; y: number }[]>([]);
  const [timeInBounds, setTimeInBounds] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const animationRef = useRef<number>(0);
  const startTimeRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const { amplitude = 50, frequency = 0.02, corridorWidth = 60, duration = 15 } = params;

  useEffect(() => {
    startTimeRef.current = Date.now();
    lastTimeRef.current = startTimeRef.current;
    
    const animate = () => {
      const currentTime = Date.now();
      const deltaTime = currentTime - lastTimeRef.current;
      setTotalTime(prev => prev + deltaTime);
      setTimeInBounds(prev => prev + deltaTime * getInBoundsRatio());
      lastTimeRef.current = currentTime;

      if (totalTime >= duration * 1000 && !isComplete) {
        endGame();
        return;
      }

      drawCanvas();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [totalTime, isComplete]);

  const getInBoundsRatio = useCallback(() => {
    if (!canvasRef.current || path.length === 0) return 0;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const currentPos = path[path.length - 1];
    
    const canvasY = (currentPos.y - rect.top) * (canvas.height / rect.height);
    const expectedX = canvas.width / 2 + Math.sin(canvasY * frequency) * amplitude;
    const actualX = (currentPos.x - rect.left) * (canvas.width / rect.width);
    
    return Math.abs(actualX - expectedX) <= corridorWidth / 2 ? 1 : 0;
  }, [path, amplitude, frequency, corridorWidth]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background
    ctx.fillStyle = '#34495e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw wave path and corridor
    ctx.strokeStyle = 'rgba(52, 152, 219, 0.3)';
    ctx.lineWidth = corridorWidth;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    for (let y = 0; y <= canvas.height; y += 2) {
      const x = canvas.width / 2 + Math.sin(y * frequency) * amplitude;
      if (y === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Draw center line
    ctx.strokeStyle = '#3498db';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let y = 0; y <= canvas.height; y += 2) {
      const x = canvas.width / 2 + Math.sin(y * frequency) * amplitude;
      if (y === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Draw user path
    if (path.length > 1) {
      const rect = canvas.getBoundingClientRect();
      ctx.strokeStyle = '#e74c3c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      
      path.forEach((point, index) => {
        const x = (point.x - rect.left) * (canvas.width / rect.width);
        const y = (point.y - rect.top) * (canvas.height / rect.height);
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
    }
  };

  const handleTouchStart = (event: React.TouchEvent | React.MouseEvent) => {
    event.preventDefault();
    const point = getEventPosition(event);
    setIsTracking(true);
    setPath([point]);
  };

  const handleTouchMove = (event: React.TouchEvent | React.MouseEvent) => {
    if (!isTracking) return;
    event.preventDefault();
    const point = getEventPosition(event);
    setPath(prev => [...prev, point]);
  };

  const handleTouchEnd = () => {
    setIsTracking(false);
  };

  const getEventPosition = (event: React.TouchEvent | React.MouseEvent) => {
    if ('touches' in event) {
      return { x: event.touches[0].clientX, y: event.touches[0].clientY };
    } else {
      return { x: event.clientX, y: event.clientY };
    }
  };

  const endGame = () => {
    setIsComplete(true);
    
    const accuracyPercentage = totalTime > 0 ? (timeInBounds / totalTime) * 100 : 0;
    const score = Math.min(100, Math.max(0, accuracyPercentage));
    
    // Calculate jitter/jerkiness
    let totalDeviation = 0;
    if (canvasRef.current && path.length > 0) {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      
      for (let i = 1; i < path.length; i++) {
        const canvasY = (path[i].y - rect.top) * (canvas.height / rect.height);
        const expectedX = canvas.width / 2 + Math.sin(canvasY * frequency) * amplitude;
        const actualX = (path[i].x - rect.left) * (canvas.width / rect.width);
        totalDeviation += Math.abs(actualX - expectedX);
      }
    }
    
    const averageDeviation = path.length > 0 ? totalDeviation / path.length : 0;
    
    const redFlags = [];
    if (accuracyPercentage < 60) redFlags.push('Low time in bounds');
    if (averageDeviation > corridorWidth * 0.3) redFlags.push('High deviation from path');
    
    onComplete({
      testId: 'waveTrace',
      score,
      metadata: {
        accuracy: accuracyPercentage,
        deviation: averageDeviation,
        pathLength: path.length
      },
      redFlags
    });
  };

  return (
    <div style={{ height: '100%', background: '#2c3e50', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px', textAlign: 'center', color: 'white' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Wave Trace</h2>
        <p style={{ fontSize: '16px', opacity: 0.8 }}>Follow the wavy line with your finger</p>
      </div>
      
      <div style={{ 
        flex: 1, 
        position: 'relative', 
        margin: '0 20px 20px',
        borderRadius: '12px',
        overflow: 'hidden'
      }}>
        <canvas
          ref={canvasRef}
          width={400}
          height={600}
          style={{
            width: '100%',
            height: '100%',
            touchAction: 'none',
            cursor: 'crosshair'
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleTouchStart}
          onMouseMove={handleTouchMove}
          onMouseUp={handleTouchEnd}
          onMouseLeave={handleTouchEnd}
        />
      </div>
      
      <div style={{ 
        padding: '20px', 
        display: 'flex', 
        justifyContent: 'space-between',
        color: 'white',
        fontSize: '16px',
        fontWeight: 'bold'
      }}>
        <span>Time: {Math.floor(totalTime / 1000)}s / {duration}s</span>
        <span>Accuracy: {Math.round((timeInBounds / totalTime) * 100 || 0)}%</span>
      </div>
    </div>
  );
};

export default WaveTraceGame;