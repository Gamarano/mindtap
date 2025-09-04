import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import { gameColors } from '../../utils/theme';

interface ScoreDisplayProps {
  score: number;
  level: number;
  bestScore: number;
}

const AnimatedText = Animated.createAnimatedComponent(Text);

export default function ScoreDisplay({ score, level, bestScore }: ScoreDisplayProps) {
  const scoreScale = useSharedValue(1);
  const levelScale = useSharedValue(1);
  
  // Animação quando score muda
  useEffect(() => {
    scoreScale.value = withSequence(
      withSpring(1.2, { damping: 10 }),
      withSpring(1, { damping: 10 })
    );
  }, [score]);

  // Animação quando level muda
  useEffect(() => {
    if (level > 1) {
      levelScale.value = withSequence(
        withSpring(1.3, { damping: 8 }),
        withSpring(1, { damping: 8 })
      );
    }
  }, [level]);

  const scoreAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scoreScale.value }],
  }));

  const levelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: levelScale.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        {/* Pontuação atual */}
        <View style={styles.scoreContainer}>
          <Text style={styles.label}>Pontos</Text>
          <AnimatedText style={[styles.scoreValue, scoreAnimatedStyle]}>
            {score}
          </AnimatedText>
        </View>

        {/* Nível */}
        <View style={styles.levelContainer}>
          <Text style={styles.label}>Nível</Text>
          <AnimatedText style={[styles.levelValue, levelAnimatedStyle]}>
            {level}
          </AnimatedText>
        </View>
      </View>

      {/* Melhor pontuação */}
      {bestScore > 0 && (
        <View style={styles.bestScoreContainer}>
          <Text style={styles.bestScoreLabel}>
            Melhor: {bestScore}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 30,
    marginBottom: 10,
  },
  scoreContainer: {
    alignItems: 'center',
    flex: 1,
  },
  levelContainer: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: gameColors.text.secondary,
    marginBottom: 4,
    textAlign: 'center',
  },
  scoreValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: gameColors.text.primary,
  },
  levelValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: gameColors.circle.success,
  },
  bestScoreContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  bestScoreLabel: {
    fontSize: 12,
    color: gameColors.text.secondary,
    textAlign: 'center',
  },
});