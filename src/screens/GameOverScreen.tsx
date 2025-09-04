import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {
  Title,
  Button,
  Text,
  Surface,
} from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useGameStore } from '../context/GameStore';
import { gameColors } from '../utils/theme';

const { width } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'GameOver'>;

export default function GameOverScreen({ navigation, route }: Props) {
  const { score, isNewRecord = false } = route.params;
  const { bestScore, setBestScore, resetGame } = useGameStore();

  // Valores animados
  const titleOpacity = useSharedValue(0);
  const scoreScale = useSharedValue(0);
  const recordScale = useSharedValue(0);
  const buttonsTranslateY = useSharedValue(50);

  useEffect(() => {
    // Salvar novo recorde se necessário
    if (isNewRecord) {
      setBestScore(score);
    }

    // Sequência de animações
    titleOpacity.value = withTiming(1, { duration: 500 });
    
    scoreScale.value = withDelay(
      300,
      withSequence(
        withTiming(1.2, { duration: 300 }),
        withTiming(1, { duration: 200 })
      )
    );

    if (isNewRecord) {
      recordScale.value = withDelay(
        600,
        withSequence(
          withTiming(1.3, { duration: 400 }),
          withTiming(1, { duration: 200 })
        )
      );
    }

    buttonsTranslateY.value = withDelay(
      800,
      withTiming(0, { duration: 400 })
    );
  }, []);

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
  }));

  const scoreAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scoreScale.value }],
  }));

  const recordAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: recordScale.value }],
  }));

  const buttonsAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: buttonsTranslateY.value }],
  }));

  const handlePlayAgain = () => {
    resetGame();
    navigation.replace('Game');
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  const getPerformanceMessage = () => {
    if (isNewRecord) {
      return "🎉 Novo Recorde! 🎉";
    }
    if (score >= bestScore * 0.8) {
      return "🔥 Quase lá!";
    }
    if (score >= bestScore * 0.5) {
      return "👍 Bom trabalho!";
    }
    return "💪 Continue tentando!";
  };

  return (
    <LinearGradient
      colors={gameColors.background.gradient}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Título Game Over */}
        <Animated.View style={[styles.titleContainer, titleAnimatedStyle]}>
          <Title style={styles.title}>Game Over</Title>
        </Animated.View>

        {/* Mensagem de performance */}
        <Text style={styles.performanceMessage}>
          {getPerformanceMessage()}
        </Text>

        {/* Card da pontuação */}
        <Animated.View style={[scoreAnimatedStyle]}>
          <Surface style={styles.scoreCard} elevation={4}>
            <Text style={styles.scoreLabel}>Sua Pontuação</Text>
            <Text style={styles.scoreValue}>{score}</Text>
            
            {bestScore > 0 && !isNewRecord && (
              <View style={styles.bestScoreContainer}>
                <Text style={styles.bestScoreLabel}>
                  Melhor: {bestScore}
                </Text>
              </View>
            )}
          </Surface>
        </Animated.View>

        {/* Indicador de novo recorde */}
        {isNewRecord && (
          <Animated.View style={[styles.newRecordContainer, recordAnimatedStyle]}>
            <Surface style={styles.newRecordCard} elevation={6}>
              <Text style={styles.newRecordText}>🏆 NOVO RECORDE! 🏆</Text>
              <Text style={styles.newRecordSubtext}>
                Você superou sua melhor pontuação!
              </Text>
            </Surface>
          </Animated.View>
        )}

        {/* Estatísticas rápidas */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {Math.floor(score / 10)}
            </Text>
            <Text style={styles.statLabel}>Círculos tocados</Text>
          </View>
          
          <View style={styles.statDivider} />
          
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              {Math.floor(score / 100) + 1}
            </Text>
            <Text style={styles.statLabel}>Nível alcançado</Text>
          </View>
        </View>

        {/* Botões */}
        <Animated.View style={[styles.buttonContainer, buttonsAnimatedStyle]}>
          <Button
            mode="contained"
            onPress={handlePlayAgain}
            style={styles.playAgainButton}
            labelStyle={styles.playAgainLabel}
            icon="refresh"
          >
            Jogar Novamente
          </Button>

          <Button
            mode="outlined"
            onPress={handleGoHome}
            style={styles.homeButton}
            textColor={gameColors.text.secondary}
            icon="home"
          >
            Menu Principal
          </Button>
        </Animated.View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  titleContainer: {
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: gameColors.text.primary,
    textAlign: 'center',
  },
  performanceMessage: {
    fontSize: 18,
    color: gameColors.text.secondary,
    textAlign: 'center',
    marginBottom: 30,
  },
  scoreCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
    minWidth: width * 0.7,
  },
  scoreLabel: {
    color: gameColors.text.secondary,
    fontSize: 16,
    marginBottom: 8,
  },
  scoreValue: {
    color: gameColors.text.primary,
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  bestScoreContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  bestScoreLabel: {
    color: gameColors.text.secondary,
    fontSize: 14,
  },
  newRecordContainer: {
    marginBottom: 20,
  },
  newRecordCard: {
    backgroundColor: gameColors.circle.success,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  newRecordText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  newRecordSubtext: {
    color: 'white',
    fontSize: 14,
    opacity: 0.9,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 40,
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    color: gameColors.text.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: gameColors.text.secondary,
    fontSize: 12,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    marginHorizontal: 20,
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
  },
  playAgainButton: {
    backgroundColor: gameColors.circle.default,
    borderRadius: 25,
    paddingVertical: 8,
  },
  playAgainLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: gameColors.text.primary,
  },
  homeButton: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 25,
    paddingVertical: 8,
  },
});