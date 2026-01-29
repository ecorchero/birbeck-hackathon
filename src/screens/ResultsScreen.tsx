import React from 'react';
import type { SessionData } from '../types';

interface ResultsScreenProps {
  sessionData: SessionData | null;
  onRestart: () => void;
  onHome: () => void;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ sessionData, onRestart, onHome }) => {
  if (!sessionData) {
    return (
      <div className="screen results-screen">
        <h2>No Results Available</h2>
        <button onClick={onHome} className="button primary">
          Back to Home
        </button>
      </div>
    );
  }

  const getRecommendationMessage = () => {
    if (sessionData.userAdmittedConsumption) {
      return {
        title: "Don't Drive",
        message: "You admitted consuming alcohol. Please don't drive.",
        color: '#e74c3c',
        showAlternatives: true
      };
    }
    
    if (sessionData.outcome === 'likely_impaired') {
      return {
        title: "Possible Impairment Detected",
        message: "Your test results suggest possible impairment. Don't drive.",
        color: '#e67e22',
        showAlternatives: true
      };
    }
    
    if (sessionData.outcome === 'possible_impairment') {
      return {
        title: "Consider Alternatives",
        message: "Some signs of potential impairment detected. Consider not driving.",
        color: '#f39c12',
        showAlternatives: true
      };
    }
    
    return {
      title: "No Obvious Impairment Detected",
      message: "Still, don't drive if you consumed alcohol or feel unsure.",
      color: '#27ae60',
      showAlternatives: false
    };
  };

  const recommendation = getRecommendationMessage();

  return (
    <div className="screen results-screen">
      <div className="card">
        <h2>Test Results</h2>
        
        <div className="score-display">
          <div className="composite-score" style={{ color: recommendation.color }}>
            {Math.round(sessionData.compositeScore)}%
          </div>
          <div className="score-label">Overall Score</div>
        </div>

        <div className="recommendation" style={{ borderColor: recommendation.color }}>
          <h3 style={{ color: recommendation.color }}>{recommendation.title}</h3>
          <p>{recommendation.message}</p>
        </div>

        <div className="test-breakdown">
          <h4>Performance Breakdown:</h4>
          {sessionData.testResults.map((test, index) => (
            <div key={index} className="test-result">
              <span className="test-name">{test.testId}</span>
              <span className="test-score">{test.score}%</span>
            </div>
          ))}
        </div>

        {recommendation.showAlternatives && (
          <div className="alternatives">
            <h4>Get Home Safely:</h4>
            <div className="alt-buttons">
              <button 
                className="button secondary"
                onClick={() => {
                  // TODO: Implement Uber integration
                  window.open('https://m.uber.com/', '_blank');
                }}
              >
                Get an Uber
              </button>
              <button 
                className="button secondary"
                onClick={() => {
                  // TODO: Implement contact functionality
                  const phone = prompt('Enter friend\'s phone number:');
                  if (phone) {
                    window.open(`tel:${phone}`, '_blank');
                  }
                }}
              >
                Call a Friend
              </button>
              <button 
                className="button secondary"
                onClick={() => {
                  // TODO: Implement maps integration
                  window.open('https://maps.google.com/', '_blank');
                }}
              >
                Open Maps
              </button>
            </div>
          </div>
        )}

        <div className="disclaimer">
          <p>
            <strong>Important:</strong> This is not a breathalyzer or medical device. 
            If you consumed alcohol or feel impaired, do not drive.
          </p>
        </div>

        <div className="action-buttons">
          <button onClick={onRestart} className="button primary">
            Take Test Again
          </button>
          <button onClick={onHome} className="button secondary">
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsScreen;