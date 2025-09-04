export interface Circle {
    id: string;
    x: number;
    y: number;
    radius: number;
    color: string;
    createdAt: number;
    maxLifetime: number;
  }
  
  export interface GameState {
    isPlaying: boolean;
    isPaused: boolean;
    isGameOver: boolean;
    score: number;
    bestScore: number;
    level: number;
    lives: number;
    circles: Circle[];
    gameStartTime: number;
  }
  
  export interface GameSettings {
    difficulty: 'easy' | 'normal' | 'hard';
    soundEnabled: boolean;
    vibrationEnabled: boolean;
    theme: 'default' | 'neon' | 'minimal';
  }
  
  export type GameAction = 
    | { type: 'START_GAME' }
    | { type: 'PAUSE_GAME' }
    | { type: 'RESUME_GAME' }
    | { type: 'END_GAME' }
    | { type: 'ADD_CIRCLE'; payload: Circle }
    | { type: 'REMOVE_CIRCLE'; payload: string }
    | { type: 'UPDATE_SCORE'; payload: number }
    | { type: 'RESET_GAME' };