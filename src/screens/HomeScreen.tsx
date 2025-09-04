import React from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ImageBackground,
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
  withRepeat,
  withTiming,
  useEffect as useReanimatedEffect,
} from 'react-native-reanimated';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useGameStore } from '../context/GameStore';
import { gameColors } from '../utils/theme';

const { width, height } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const { bestScore, resetGame } = useGameStore();
  
  // Animação do título
  const titleScale = useSharedValue(1);
  const titleOpacity = useSharedValue(0);

  useReanimatedEffect(() => {
    titleOpacity.value = withTiming(1, { duration: 1000 });
    titleScale.value = withRepeat(
      withTiming(1.05, { duration: 2000 }),
      -1,
      true
    );
  }, []);

  const animatedTitleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
    opacity: titleOpacity.value,
  }));

  const handleStartGame = () => {
    resetGame();
    navigation.navigate('Game');
  };

  return (
    <LinearGradient
      colors={gameColors.background.gradient}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Título animado */}
        <Animated.View style={[styles.titleContainer, animatedTitleStyle]}>
          <Title style={styles.title}>MindTap</Title>
          <Text style={styles.subtitle}>Toque da Concentração</Text>
        </Animated.View>

        {/* Melhor pontuação */}
        {bestScore > 0 && (
          <Surface style={styles.scoreCard} elevation={2}>
            <Text style={styles.scoreLabel}>Melhor Pontuação</Text>
            <Text style={styles.scoreValue}>{bestScore}</Text>
          </Surface>
        )}

        {/* Botões */}
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={handleStartGame}
            style={styles.playButton}
            labelStyle={styles.playButtonLabel}
            icon="play"
          >
            Jogar
          </Button>

          <View style={styles.secondaryButtons}>
            <Button
              mode="outlined"
              onPress={() => {/* TODO: Implementar tela de configurações */}}
              style={styles.secondaryButton}
              textColor={gameColors.text.secondary}
            >
              Configurações
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => {/* TODO: Implementar tela de ranking */}}
              style={styles.secondaryButton}
              textColor={gameColors.text.secondary}
            >
              Ranking
            </Button>
          </View>
        </View>

        {/* Instruções */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>Como Jogar:</Text>
          <Text style={styles.instructionsText}>
            • Toque nos círculos antes que desapareçam
          </Text>
          <Text style={styles.instructionsText}>
            • Ganhe pontos pela velocidade de reação
          </Text>
          <Text style={styles.instructionsText}>
            • A dificuldade aumenta com o tempo
          </Text>
        </View>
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
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: gameColors.text.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: gameColors.text.secondary,
    textAlign: 'center',
  },
  scoreCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 40,
    minWidth: 200,
  },
  scoreLabel: {
    color: gameColors.text.secondary,
    fontSize: 14,
    marginBottom: 4,
  },
  scoreValue: {
    color: gameColors.text.primary,
    fontSize: 32,
    fontWeight: 'bold',
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: gameColors.circle.default,
    borderRadius: 25,
    paddingVertical: 8,
    paddingHorizontal: 40,
    marginBottom: 20,
    elevation: 4,
  },
  playButtonLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: gameColors.text.primary,
  },
  secondaryButtons: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 40,
  },
  secondaryButton: {
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 20,
  },
  instructionsContainer: {
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 20,
    width: '100%',
  },
  instructionsTitle: {
    color: gameColors.text.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  instructionsText: {
    color: gameColors.text.secondary,
    fontSize: 14,
    marginBottom: 6,
  },
});