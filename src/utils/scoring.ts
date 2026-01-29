import type { SessionData } from '../types';

export const calculateImpairmentScore = (sessionData: Omit<SessionData, 'outcome'>): {
  outcome: SessionData['outcome'];
  redFlags: string[];
} => {
  const redFlags: string[] = [];
  
  // If user admitted consumption, always recommend not driving
  if (sessionData.userAdmittedConsumption) {
    return {
      outcome: 'likely_impaired',
      redFlags: ['User admitted alcohol consumption']
    };
  }
  
  // Check for individual test red flags
  sessionData.testResults.forEach((test) => {
    test.redFlags.forEach(flag => {
      redFlags.push(`${test.testId}: ${flag}`);
    });
  });
  
  // Check composite score
  const compositeScore = sessionData.compositeScore;
  
  // Check for extremely poor performance
  if (compositeScore < 40) {
    return {
      outcome: 'likely_impaired',
      redFlags: [...redFlags, 'Very low composite score']
    };
  }
  
  // Check for multiple red flags
  if (redFlags.length >= 2) {
    return {
      outcome: 'likely_impaired',
      redFlags
    };
  }
  
  // Check for moderate performance issues
  if (compositeScore < 60 || redFlags.length === 1) {
    return {
      outcome: 'possible_impairment',
      redFlags
    };
  }
  
  // Even good performance gets inconclusive if we're not confident
  if (compositeScore < 80) {
    return {
      outcome: 'inconclusive',
      redFlags
    };
  }
  
  return {
    outcome: 'no_obvious_impairment',
    redFlags
  };
};

export const getRecommendationText = (outcome: SessionData['outcome']): string => {
  switch (outcome) {
    case 'likely_impaired':
      return 'Likely impaired — don\'t drive';
    case 'possible_impairment':
      return 'Possible impairment — don\'t drive';
    case 'inconclusive':
      return 'Inconclusive — don\'t drive if you drank or feel unsure';
    case 'no_obvious_impairment':
      return 'No obvious impairment detected — still do not drive if you drank';
  }
};

export const getExplanationText = (outcome: SessionData['outcome']): string => {
  switch (outcome) {
    case 'likely_impaired':
      return 'Based on your test performance, we detected clear signs of impairment. Please do not drive.';
    case 'possible_impairment':
      return 'Your test results suggest possible impairment. When in doubt, don\'t drive.';
    case 'inconclusive':
      return 'Results were unclear. If you\'ve consumed alcohol or feel unsure, please don\'t drive.';
    case 'no_obvious_impairment':
      return 'No clear signs of impairment were detected. However, this is not a guarantee. If you drank any alcohol or feel unsure, do not drive.';
  }
};