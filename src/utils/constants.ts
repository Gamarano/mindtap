export const GAME_CONFIG = {
    // Configurações dos círculos
    CIRCLE_MIN_RADIUS: 30,
    CIRCLE_MAX_RADIUS: 50,
    CIRCLE_LIFETIME: 2000, // 2 segundos
    CIRCLE_SPAWN_INTERVAL: 1500, // 1.5 segundos
    
    // Pontuação
    BASE_POINTS: 10,
    SPEED_BONUS_MULTIPLIER: 2,
    
    // Níveis de dificuldade
    DIFFICULTY: {
      EASY: {
        spawnInterval: 2000,
        circleLifetime: 3000,
        maxCircles: 3,
      },
      NORMAL: {
        spawnInterval: 1500,
        circleLifetime: 2000,
        maxCircles: 5,
      },
      HARD: {
        spawnInterval: 1000,
        circleLifetime: 1500,
        maxCircles: 7,
      },
    },
    
    // Progressão
    LEVEL_UP_SCORE: 100,
    SPEED_INCREASE_PER_LEVEL: 0.1,
    
    // Limites da tela (margem de segurança)
    SCREEN_MARGIN: 60,
  };
  
  export const COLORS = {
    CIRCLES: [
      '#6366F1', // Indigo
      '#EC4899', // Pink
      '#10B981', // Emerald
      '#F59E0B', // Amber
      '#EF4444', // Red
      '#8B5CF6', // Violet
      '#06B6D4', // Cyan
      '#84CC16', // Lime
    ],
  };
  
  export const SOUNDS = {
    TAP: 'tap',
    MISS: 'miss',
    GAME_OVER: 'game_over',
    LEVEL_UP: 'level_up',
  };