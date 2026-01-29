export interface TestResult {
  testId: string;
  score: number; // 0-100
  metadata: {
    reactionTime?: number;
    deviation?: number;
    errors?: number;
    accuracy?: number;
    [key: string]: any;
  };
  redFlags: string[];
}

export interface SessionData {
  id: string;
  timestamp: number;
  testResults: TestResult[];
  compositeScore: number;
  userAdmittedConsumption: boolean;
  outcome: 'likely_impaired' | 'possible_impairment' | 'inconclusive' | 'no_obvious_impairment';
  testSequence: string[];
}

export interface TestConfig {
  id: string;
  name: string;
  duration: number; // seconds
  description: string;
}

export type GameType = 'waveTrace' | 'reactionTap' | 'stroopPop' | 'quickMath' | 'memoryBlink' | 'pointerMaze';

export interface GameState {
  currentTestIndex: number;
  tests: GameType[];
  isCompleted: boolean;
}