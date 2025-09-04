import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#6366F1',
    secondary: '#EC4899',
    tertiary: '#10B981',
    background: '#F8FAFC',
    surface: '#FFFFFF',
    error: '#EF4444',
    onPrimary: '#FFFFFF',
    onSecondary: '#FFFFFF',
    onBackground: '#1E293B',
    onSurface: '#475569',
  },
};

export const gameColors = {
  circle: {
    default: '#6366F1',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
  background: {
    game: '#0F172A',
    gradient: ['#0F172A', '#1E293B'],
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#CBD5E1',
    accent: '#6366F1',
  },
};

export const animations = {
  spring: {
    damping: 15,
    stiffness: 150,
  },
  timing: {
    duration: 300,
  },
};