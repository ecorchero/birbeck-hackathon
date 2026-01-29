import type { GameType } from '../types';

export const generateSeed = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

export const seededRandom = (seed: string) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return () => {
    hash = (hash * 9301 + 49297) % 233280;
    return hash / 233280;
  };
};

export const shuffleArray = <T>(array: T[], seed: string): T[] => {
  const random = seededRandom(seed);
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const selectRandomTests = (availableTests: GameType[], count: number, seed: string): GameType[] => {
  const shuffled = shuffleArray(availableTests, seed);
  return shuffled.slice(0, count);
};

export const randomRange = (min: number, max: number, seed: string): number => {
  const random = seededRandom(seed);
  return min + random() * (max - min);
};

export const randomInt = (min: number, max: number, seed: string): number => {
  return Math.floor(randomRange(min, max + 1, seed));
};

export const generateTestParameters = (testId: GameType, seed: string): any => {
  
  switch (testId) {
    case 'waveTrace':
      return {
        amplitude: randomRange(30, 80, seed + 'amp'),
        frequency: randomRange(0.01, 0.04, seed + 'freq'),
        speed: randomRange(1, 3, seed + 'speed'),
        corridorWidth: randomRange(40, 80, seed + 'width'),
        duration: 15
      };
      
    case 'reactionTap':
      return {
        totalRounds: randomInt(8, 12, seed + 'rounds'),
        fakeOutRounds: randomInt(2, 4, seed + 'fakes'),
        minWaitTime: randomInt(1000, 2000, seed + 'minWait'),
        maxWaitTime: randomInt(2500, 4000, seed + 'maxWait'),
        targetDuration: randomInt(1500, 2500, seed + 'targetDuration')
      };
      
    case 'stroopPop':
      return {
        trials: randomInt(12, 16, seed + 'trials'),
        stimulusDuration: randomInt(800, 1200, seed + 'stimulus'),
        responseTimeout: randomInt(3000, 5000, seed + 'timeout')
      };
      
    case 'quickMath':
      return {
        questions: randomInt(10, 15, seed + 'questions'),
        difficulty: randomRange(0.3, 0.8, seed + 'difficulty'),
        timePerQuestion: randomInt(5000, 8000, seed + 'timePerQuestion')
      };
      
    case 'memoryBlink':
      return {
        iconsToRemember: randomInt(4, 7, seed + 'icons'),
        displayTime: randomInt(2000, 3000, seed + 'displayTime'),
        optionsToShow: randomInt(6, 9, seed + 'options')
      };
      
    case 'pointerMaze':
      return {
        gridSize: randomInt(8, 12, seed + 'gridSize'),
        obstacleCount: randomInt(5, 12, seed + 'obstacles'),
        gateCount: randomInt(3, 6, seed + 'gates'),
        timeLimit: randomInt(30, 45, seed + 'timeLimit')
      };
      
    default:
      return {};
  }
};