import { create } from 'zustand';
import { GameState, Circle, GameSettings } from '../types/game';

interface GameStore extends GameState {
  settings: GameSettings;
  
  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  
  addCircle: (circle: Circle) => void;
  removeCircle: (id: string) => void;
  updateScore: (points: number) => void;
  setBestScore: (score: number) => void;
  
  updateSettings: (settings: Partial<GameSettings>) => void;
}

const initialState: GameState = {
  isPlaying: false,
  isPaused: false,
  isGameOver: false,
  score: 0,
  bestScore: 0,
  level: 1,
  lives: 3,
  circles: [],
  gameStartTime: 0,
};

const initialSettings: GameSettings = {
  difficulty: 'normal',
  soundEnabled: true,
  vibrationEnabled: true,
  theme: 'default',
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,
  settings: initialSettings,

  startGame: () => set({
    isPlaying: true,
    isPaused: false,
    isGameOver: false,
    score: 0,
    level: 1,
    lives: 3,
    circles: [],
    gameStartTime: Date.now(),
  }),

  pauseGame: () => set({ isPaused: true }),

  resumeGame: () => set({ isPaused: false }),

  endGame: () => {
    const { score, bestScore } = get();
    const newBestScore = Math.max(score, bestScore);
    
    set({
      isPlaying: false,
      isGameOver: true,
      bestScore: newBestScore,
      circles: [],
    });
  },

  resetGame: () => set(initialState),

  addCircle: (circle) => set((state) => ({
    circles: [...state.circles, circle],
  })),

  removeCircle: (id) => set((state) => ({
    circles: state.circles.filter(circle => circle.id !== id),
  })),

  updateScore: (points) => set((state) => ({
    score: state.score + points,
    level: Math.floor((state.score + points) / 100) + 1,
  })),

  setBestScore: (score) => set({ bestScore: score }),

  updateSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings },
  })),
}));