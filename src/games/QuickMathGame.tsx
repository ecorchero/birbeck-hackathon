import React, { useState, useEffect } from 'react';
import type { TestResult } from '../types';

interface QuickMathGameProps {
  onComplete: (result: TestResult) => void;
  params: any;
}

const QuickMathGame: React.FC<QuickMathGameProps> = ({ onComplete, params }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [question, setQuestion] = useState({ num1: 0, num2: 0, operator: '+', answer: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [answers, setAnswers] = useState<Array<{ correct: boolean; responseTime: number }>>([]);
  const [showFeedback, setShowFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [startTime, setStartTime] = useState(0);
  
  const { questions = 10, difficulty = 0.5, timePerQuestion = 7000 } = params;
  
  useEffect(() => {
    generateQuestion();
    setStartTime(Date.now());
  }, []);

  const generateQuestion = () => {
    const operators = ['+', '-'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    let num1, num2, answer;
    
    if (difficulty < 0.3) {
      // Easy: small numbers
      num1 = Math.floor(Math.random() * 10) + 1;
      num2 = Math.floor(Math.random() * 10) + 1;
    } else if (difficulty < 0.7) {
      // Medium: medium numbers
      num1 = Math.floor(Math.random() * 20) + 5;
      num2 = Math.floor(Math.random() * 20) + 5;
    } else {
      // Hard: larger numbers
      num1 = Math.floor(Math.random() * 50) + 10;
      num2 = Math.floor(Math.random() * 30) + 5;
    }
    
    // Avoid negative results for simplicity
    if (operator === '-' && num2 > num1) {
      [num1, num2] = [num2, num1];
    }
    
    switch (operator) {
      case '+':
        answer = num1 + num2;
        break;
      case '-':
        answer = num1 - num2;
        break;
      default:
        answer = num1 + num2;
    }
    
    setQuestion({ num1, num2, operator, answer });
    setUserAnswer('');
    setShowFeedback(null);
    setStartTime(Date.now());
  };

  const handleSubmit = () => {
    const responseTime = Date.now() - startTime;
    const correct = parseInt(userAnswer) === question.answer;
    
    setAnswers(prev => [...prev, { correct, responseTime }]);
    setShowFeedback(correct ? 'correct' : 'incorrect');
    
    setTimeout(() => {
      if (currentQuestion < questions - 1) {
        setCurrentQuestion(prev => prev + 1);
        generateQuestion();
      } else {
        endGame();
      }
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && userAnswer.trim()) {
      handleSubmit();
    }
  };

  const endGame = () => {
    const correctAnswers = answers.filter(answer => answer.correct).length;
    const accuracy = answers.length > 0 ? (correctAnswers / answers.length) * 100 : 0;
    const avgResponseTime = answers.length > 0 
      ? answers.reduce((sum, answer) => sum + answer.responseTime, 0) / answers.length 
      : 999999;
    
    const score = calculateScore(accuracy, avgResponseTime);
    
    const redFlags = [];
    if (accuracy < 70) redFlags.push('Low math accuracy');
    if (avgResponseTime > timePerQuestion * 0.8) redFlags.push('Slow math responses');
    if (accuracy < 50) redFlags.push('Very poor math performance');
    
    onComplete({
      testId: 'quickMath',
      score,
      metadata: {
        accuracy,
        avgResponseTime,
        correctAnswers,
        totalQuestions: answers.length,
        timePerQuestion
      },
      redFlags
    });
  };

  const calculateScore = (accuracy: number, avgResponseTime: number): number => {
    let score = 100;
    
    // Accuracy component
    if (accuracy < 100) {
      score -= (100 - accuracy) * 0.7;
    }
    
    // Response time component (penalize very slow responses)
    if (avgResponseTime > timePerQuestion * 0.6) {
      score -= Math.min(25, (avgResponseTime - timePerQuestion * 0.6) / 100);
    }
    
    return Math.max(0, Math.min(100, Math.round(score)));
  };

  return (
    <div style={{ height: '100%', background: '#2c3e50', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px', textAlign: 'center', color: 'white' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>Quick Math</h2>
        <p style={{ fontSize: '16px', opacity: 0.8 }}>Solve the arithmetic problems quickly!</p>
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
          Question {currentQuestion + 1} of {questions}
        </div>
        
        <div style={{ 
          backgroundColor: 'white',
          padding: '40px',
          borderRadius: '16px',
          marginBottom: '30px',
          minWidth: '300px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#2c3e50', marginBottom: '20px' }}>
            {question.num1} {question.operator} {question.num2} = ?
          </div>
          
          <input
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Your answer"
            style={{
              width: '100%',
              padding: '15px',
              fontSize: '20px',
              textAlign: 'center',
              border: '2px solid #3498db',
              borderRadius: '8px',
              outline: 'none'
            }}
            disabled={showFeedback !== null}
            autoFocus
          />
        </div>
        
        {showFeedback && (
          <div
            style={{
              padding: '16px 24px',
              borderRadius: '8px',
              marginBottom: '20px',
              backgroundColor: showFeedback === 'correct' ? '#27ae60' : '#e74c3c',
              color: 'white',
              fontSize: '18px',
              fontWeight: 'bold'
            }}
          >
            {showFeedback === 'correct' ? '✓ Correct!' : `✗ Incorrect! Answer was ${question.answer}`}
          </div>
        )}
        
        <button
          onClick={handleSubmit}
          disabled={!userAnswer.trim() || showFeedback !== null}
          style={{
            padding: '15px 30px',
            borderRadius: '8px',
            border: 'none',
            backgroundColor: !userAnswer.trim() || showFeedback !== null ? '#95a5a6' : '#3498db',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px',
            cursor: !userAnswer.trim() || showFeedback !== null ? 'not-allowed' : 'pointer',
            marginBottom: '20px'
          }}
        >
          Submit
        </button>
        
        <div style={{ 
          textAlign: 'center',
          color: 'white',
          fontSize: '16px'
        }}>
          Correct: {answers.filter(a => a.correct).length} / {answers.length}
        </div>
      </div>
    </div>
  );
};

export default QuickMathGame;