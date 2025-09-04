import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  BackHandler,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Portal, Dialog, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { v4 as uuidv4 } from 'react-native-uuid';

// Components
import GameCircle from '../components/game/GameCircle';
import ScoreDisplay from '../components/game/ScoreDisplay';

// Store & Types
import { useGameStore } from '../context/GameStore';
import { RootStackParamList } from '../types/navigation';
import { Circle } from '../types/game';

// Utils
import { gameColors } from '../utils/theme';
import { GAME_CONFIG, COLORS } from '../utils/constants';

const { width, height } = Dimensions.get('window');

type Props = NativeStackScreenProps<RootStackParamList, 'Game'>;

export default function GameScreen({ navigation }: Props) {
  const {
    isPlaying,
    isPaused,
    isGameOver,
    score,
    bestScore,
    level,
    circles,
    startGame,
    pauseGame,
    resumeGame,
    endGame,
    addCircle,
    removeCircle,
    updateScore,
  } = useGameStore();

  const [showPauseDialog, setShowPauseDialog] = useState(false);
  const gameLoopRef = useRef<NodeJS.Timeout>();
  const circleTimeoutRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Calcular área de jogo (evitar overlap com UI)
  const gameArea = {
    minX: GAME_CONFIG.SCREEN_MARGIN,
    maxX: width - GAME_CONFIG.SCREEN_MARGIN,
    minY: 120, // Espaço para score display
    maxY: height - 200, // Espaço para botões
  };

  // Inicializar jogo
  useEffect(() => {
    startGame();
    startGameLoop();

    // Handler para botão voltar do Android
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackPress
    );

    return () => {
      stopGameLoop();
      backHandler.remove();
    };
  }, []);

  // Observar mudanças no estado do jogo
  useEffect(() => {
    if (isGameOver) {
      handleGameOver();
    }
  }, [isGameOver]);

  useEffect(() => {
    if (isPaused) {
      stopGameLoop();
    } else if (isPlaying && !isPaused) {
      startGameLoop();
    }
  }, [isPaused, isPlaying]);

  // Lógica do loop principal do jogo
  const startGameLoop = () => {
    if (gameLoopRef.current) return;

    gameLoopRef.current = setInterval(() => {
      if (!isPaused && isPlaying && !isGameOver) {
        spawnCircle();
      }
    }, getSpawnInterval());
  };

  const stopGameLoop = () => {
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = undefined;
    }
  };

  // Gerar posição aleatória para círculo
  const generateRandomPosition = (radius: number) => {
    const x = Math.random() * (gameArea.maxX - gameArea.minX - radius * 2) + gameArea.minX + radius;
    const y = Math.random() * (gameArea.maxY - gameArea.minY - radius * 2) + gameArea.minY + radius;
    
    return { x, y };
  };

  // Verificar se posição não overlapa com círculos existentes
  const isPositionValid = (x: number, y: number, radius: number) => {
    return circles.every(circle => {
      const distance = Math.sqrt(
        Math.pow(x - circle.x, 2) + Math.pow(y - circle.y, 2)
      );
      return distance > (radius + circle.radius + 20); // 20px de margem
    });
  };

  // Criar novo círculo
  const spawnCircle = () => {
    if (circles.length >= getMaxCircles()) return;

    const radius = GAME_CONFIG.CIRCLE_MIN_RADIUS + 
                  Math.random() * (GAME_CONFIG.CIRCLE_MAX_RADIUS - GAME_CONFIG.CIRCLE_MIN_RADIUS);
    
    let attempts = 0;
    let position;
    
    // Tentar encontrar posição válida (máximo 10 tentativas)
    do {
      position = generateRandomPosition(radius);
      attempts++;
    } while (!isPositionValid(position.x, position.y, radius) && attempts < 10);

    if (attempts >= 10) return; // Não conseguiu encontrar posição válida

    const circle: Circle = {
      id: uuidv4(),
      x: position.x,
      y: position.y,
      radius,
      color: COLORS.CIRCLES[Math.floor(Math.random() * COLORS.CIRCLES.length)],
      createdAt: Date.now(),
      maxLifetime: getCircleLifetime(),
    };

    addCircle(circle);

    // Configurar timeout para expirar círculo
    const timeoutId = setTimeout(() => {
      handleCircleExpire(circle.id);
    }, circle.maxLifetime);

    circleTimeoutRef.current.set(circle.id, timeoutId);
  };

  // Calcular intervalo de spawn baseado no nível
  const getSpawnInterval = () => {
    const baseInterval = GAME_CONFIG.CIRCLE_SPAWN_INTERVAL;
    const levelMultiplier = Math.max(0.3, 1 - (level - 1) * 0.1);
    return Math.floor(baseInterval * levelMultiplier);
  };

  // Calcular tempo de vida dos círculos baseado no nível
  const getCircleLifetime = () => {
    const baseLifetime = GAME_CONFIG.CIRCLE_LIFETIME;
    const levelMultiplier = Math.max(0.5, 1 - (level - 1) * 0.05);
    return Math.floor(baseLifetime * levelMultiplier);
  };

  // Calcular número máximo de círculos na tela
  const getMaxCircles = () => {
    return Math.min(7, 3 + Math.floor(level / 2));
  };

  // Handler para toque no círculo
  const handleCircleTap = (circleId: string) => {
    const circle = circles.find(c => c.id === circleId);
    if (!circle) return;

    // Calcular pontos baseado na velocidade de reação
    const reactionTime = Date.now() - circle.createdAt;
    const speedBonus = Math.max(1, Math.floor((circle.maxLifetime - reactionTime) / 100));
    const points = GAME_CONFIG.BASE_POINTS + speedBonus * GAME_CONFIG.SPEED_BONUS_MULTIPLIER;

    updateScore(points);
    removeCircle(circleId);

    // Limpar timeout
    const timeoutId = circleTimeoutRef.current.get(circleId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      circleTimeoutRef.current.delete(circleId);
    }
  };

  // Handler para círculo expirado
  const handleCircleExpire = (circleId: string) => {
    removeCircle(circleId);
    circleTimeoutRef.current.delete(circleId);
    
    // Game over quando círculo expira
    endGame();
  };

  // Handler para botão voltar
  const handleBackPress = () => {
    if (isPlaying && !isPaused) {
      handlePause();
      return true;
    }
    return false;
  };

  // Handler para pause
  const handlePause = () => {
    pauseGame();
    setShowPauseDialog(true);
  };

  // Handler para resume
  const handleResume = () => {
    setShowPauseDialog(false);
    resumeGame();
  };

  // Handler para sair do jogo
  const handleQuit = () => {
    setShowPauseDialog(false);
    stopGameLoop();
    
    // Limpar todos os timeouts
    circleTimeoutRef.current.forEach(timeoutId => clearTimeout(timeoutId));
    circleTimeoutRef.current.clear();
    
    navigation.goBack();
  };

  // Handler para game over
  const handleGameOver = () => {
    stopGameLoop();
    
    // Limpar todos os timeouts
    circleTimeoutRef.current.forEach(timeoutId => clearTimeout(timeoutId));
    circleTimeoutRef.current.clear();
    
    // Navegar para tela de game over
    setTimeout(() => {
      navigation.replace('GameOver', {
        score,
        isNewRecord: score > bestScore,
      });
    }, 1000);
  };

  return (
    <LinearGradient colors={gameColors.background.gradient} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header com pontuação */}
        <ScoreDisplay score={score} level={level} bestScore={bestScore} />

        {/* Área do jogo */}
        <View style={styles.gameArea}>
          {circles.map(circle => (
            <GameCircle
              key={circle.id}
              circle={circle}
              onPress={handleCircleTap}
              onExpire={handleCircleExpire}
            />
          ))}
        </View>

        {/* Botão de pause */}
        <View style={styles.controlsContainer}>
          <Button
            mode="contained"
            onPress={handlePause}
            style={styles.pauseButton}
            icon="pause"
            buttonColor="rgba(255, 255, 255, 0.2)"
            textColor={gameColors.text.primary}
          >
            Pausar
          </Button>
        </View>

        {/* Dialog de pause */}
        <Portal>
          <Dialog visible={showPauseDialog} dismissable={false}>
            <Dialog.Title style={styles.dialogTitle}>Jogo Pausado</Dialog.Title>
            <Dialog.Content>
              <Text style={styles.dialogText}>
                O que deseja fazer?
              </Text>
            </Dialog.Content>
            <Dialog.Actions style={styles.dialogActions}>
              <Button onPress={handleQuit} textColor={gameColors.circle.danger}>
                Sair
              </Button>
              <Button onPress={handleResume} mode="contained">
                Continuar
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  controlsContainer: {
    paddingHorizontal: 30,
    paddingBottom: 20,
    alignItems: 'center',
  },
  pauseButton: {
    borderRadius: 25,
    paddingHorizontal: 30,
  },
  dialogTitle: {
    textAlign: 'center',
    color: gameColors.text.onSurface,
  },
  dialogText: {
    textAlign: 'center',
    fontSize: 16,
    color: gameColors.text.onSurface,
  },
  dialogActions: {
    justifyContent: 'space-around',
  },
});