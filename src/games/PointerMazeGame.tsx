import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { TestResult } from '../types';

interface PointerMazeGameProps {
  onComplete: (result: TestResult) => void;
  params: any;
}

interface Gate {
  x: number;
  y: number;
  width: number;
  height: number;
  isOpen: boolean;
}

interface Position {
  x: number;
  y: number;
}

const PointerMazeGame: React.FC<PointerMazeGameProps> = ({ onComplete, params }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 50, y: 50 });
  const [gates, setGates] = useState<Gate[]>([]);
  const [startTime, setStartTime] = useState(0);
  const [collisions, setCollisions] = useState(0);
  const [path, setPath] = useState<Position[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  
  const { 
    mazeWidth = 300, 
    mazeHeight = 400, 
    gateCount = 8, 
    playerSize = 20,
    gateWidth = 60,
    gateHeight = 20
  } = params;

  // Generate random maze layout
  const generateMaze = useCallback(() => {
    const newGates: Gate[] = [];
    const usedPositions = new Set<string>();
    
    for (let i = 0; i < gateCount; i++) {
      let x, y, attempts = 0;
      do {
        x = Math.random() * (mazeWidth - gateWidth);
        y = 50 + (i * (mazeHeight - 100) / gateCount);
        attempts++;
      } while (usedPositions.has(`${Math.floor(x/50)},${Math.floor(y/50)}`) && attempts < 50);
      
      usedPositions.add(`${Math.floor(x/50)},${Math.floor(y/50)}`);
      
      newGates.push({
        x,
        y,
        width: gateWidth,
        height: gateHeight,
        isOpen: Math.random() > 0.3 // 70% of gates are open
      });
    }
    
    setGates(newGates);
  }, [mazeWidth, mazeHeight, gateCount, gateWidth, gateHeight]);

  // Initialize game
  useEffect(() => {
    generateMaze();
    setStartTime(Date.now());
    setIsPlaying(true);
  }, [generateMaze]);

  // Check collision with gates
  const checkCollision = useCallback((pos: Position, gateList: Gate[]) => {
    for (const gate of gateList) {
      if (!gate.isOpen) {
        if (
          pos.x < gate.x + gate.width &&
          pos.x + playerSize > gate.x &&
          pos.y < gate.y + gate.height &&
          pos.y + playerSize > gate.y
        ) {
          return true;
        }
      }
    }
    return false;
  }, [playerSize]);

  // Check if player reached the goal
  const checkGoal = useCallback((pos: Position) => {
    return pos.y >= mazeHeight - playerSize - 20;
  }, [mazeHeight, playerSize]);

  // Handle mouse/touch movement
  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging || !canvasRef.current || !isPlaying || isComplete) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left - playerSize/2, mazeWidth - playerSize));
    const y = Math.max(0, Math.min(clientY - rect.top - playerSize/2, mazeHeight - playerSize));

    const newPos = { x, y };
    
    // Check for collisions
    if (checkCollision(newPos, gates)) {
      setCollisions(prev => prev + 1);
      return; // Don't allow movement through closed gates
    }

    setPlayerPos(newPos);
    setPath(prev => [...prev, newPos]);

    // Check if reached goal
    if (checkGoal(newPos)) {
      endGame();
    }
  }, [isDragging, isPlaying, isComplete, playerSize, mazeWidth, mazeHeight, checkCollision, gates, checkGoal]);

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleMove(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleMove(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // End game and calculate results
  const endGame = () => {
    setIsComplete(true);
    setIsPlaying(false);
    
    const totalTime = (Date.now() - startTime) / 1000;
    const pathEfficiency = path.length > 0 ? Math.min(100, (mazeHeight / path.length) * 100) : 0;
    const collisionPenalty = Math.max(0, 100 - (collisions * 10));
    const timeScore = Math.max(0, 100 - (totalTime - 10) * 2); // Ideal time is 10 seconds
    
    const finalScore = Math.round((pathEfficiency + collisionPenalty + timeScore) / 3);
    
    const redFlags = [];
    if (collisions > 3) redFlags.push('High collision count');
    if (totalTime > 20) redFlags.push('Slow completion time');
    if (finalScore < 50) redFlags.push('Poor maze navigation');

    onComplete({
      testId: 'pointerMaze',
      score: Math.max(0, Math.min(100, finalScore)),
      metadata: {
        totalTime,
        collisions,
        pathLength: path.length,
        pathEfficiency,
        redFlags
      },
      redFlags
    });
  };

  // Draw game on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, mazeWidth, mazeHeight);

    // Draw background
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, mazeWidth, mazeHeight);

    // Draw start area
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(0, 0, mazeWidth, 40);
    ctx.fillStyle = 'white';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('START', mazeWidth / 2, 25);

    // Draw goal area
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(0, mazeHeight - 40, mazeWidth, 40);
    ctx.fillStyle = 'white';
    ctx.fillText('GOAL', mazeWidth / 2, mazeHeight - 15);

    // Draw gates
    gates.forEach(gate => {
      ctx.fillStyle = gate.isOpen ? '#27ae60' : '#e74c3c';
      ctx.fillRect(gate.x, gate.y, gate.width, gate.height);
      
      // Add gate pattern
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      if (gate.isOpen) {
        // Open gate - draw arrows
        ctx.beginPath();
        ctx.moveTo(gate.x + 10, gate.y + gate.height / 2);
        ctx.lineTo(gate.x + 20, gate.y + gate.height / 2 - 5);
        ctx.lineTo(gate.x + 20, gate.y + gate.height / 2 + 5);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(gate.x + gate.width - 10, gate.y + gate.height / 2);
        ctx.lineTo(gate.x + gate.width - 20, gate.y + gate.height / 2 - 5);
        ctx.lineTo(gate.x + gate.width - 20, gate.y + gate.height / 2 + 5);
        ctx.stroke();
      } else {
        // Closed gate - draw X
        ctx.beginPath();
        ctx.moveTo(gate.x + 10, gate.y + 5);
        ctx.lineTo(gate.x + gate.width - 10, gate.y + gate.height - 5);
        ctx.moveTo(gate.x + gate.width - 10, gate.y + 5);
        ctx.lineTo(gate.x + 10, gate.y + gate.height - 5);
        ctx.stroke();
      }
    });

    // Draw player
    ctx.fillStyle = '#3498db';
    ctx.beginPath();
    ctx.arc(playerPos.x + playerSize/2, playerPos.y + playerSize/2, playerSize/2, 0, Math.PI * 2);
    ctx.fill();

    // Draw path trail
    if (path.length > 1) {
      ctx.strokeStyle = 'rgba(52, 152, 219, 0.3)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(path[0].x + playerSize/2, path[0].y + playerSize/2);
      path.forEach(point => {
        ctx.lineTo(point.x + playerSize/2, point.y + playerSize/2);
      });
      ctx.stroke();
    }

  }, [playerPos, gates, mazeWidth, mazeHeight, playerSize, path]);

  return (
    <div className="game-container pointer-maze-game">
      <div className="game-header">
        <h3>Pointer Maze</h3>
        <p>Drag the blue dot from START to GOAL through the open gates</p>
      </div>

      <div className="game-stats">
        <div className="stat">
          <span className="label">Collisions:</span>
          <span className="value">{collisions}</span>
        </div>
        <div className="stat">
          <span className="label">Time:</span>
          <span className="value">{Math.round((Date.now() - startTime) / 1000)}s</span>
        </div>
      </div>

      <div className="canvas-container">
        <canvas
          ref={canvasRef}
          width={mazeWidth}
          height={mazeHeight}
          className="game-canvas"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ 
            touchAction: 'none',
            border: '2px solid #3498db',
            borderRadius: '8px',
            cursor: isDragging ? 'grabbing' : 'grab'
          }}
        />
      </div>

      {isComplete && (
        <div className="game-complete">
          <h4>Test Complete!</h4>
          <p>Calculating results...</p>
        </div>
      )}

      <div className="game-instructions">
        <p><strong>Instructions:</strong></p>
        <ul>
          <li>Drag the blue dot from START to GOAL</li>
          <li>Go through green (open) gates only</li>
          <li>Avoid red (closed) gates</li>
          <li>Complete as quickly and accurately as possible</li>
        </ul>
      </div>
    </div>
  );
};

export default PointerMazeGame;