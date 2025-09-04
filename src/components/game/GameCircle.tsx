import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { Circle } from '../../types/game';
import { GAME_CONFIG } from '../../utils/constants';

interface GameCircleProps {
  circle: Circle;
  onPress: (circleId: string) => void;
  onExpire: (circleId: string) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function GameCircle({ circle, onPress, onExpire }: GameCircleProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    // Animação de entrada
    scale.value = withTiming(1, { duration: 200 });
    opacity.value = withTiming(1, { duration: 200 });

    // Animação de progresso (vida do círculo)
    const lifetime = circle.maxLifetime;
    progress.value = withTiming(
      1,
      { duration: lifetime },
      (finished) => {
        if (finished) {
          // Círculo expirou
          runOnJS(onExpire)(circle.id);
        }
      }
    );
  }, []);

  const handlePress = () => {
    // Animação de tap
    scale.value = withSequence(
      withTiming(1.2, { duration: 100 }),
      withTiming(0, { duration: 100 })
    );
    opacity.value = withTiming(0, { duration: 200 });
    
    onPress(circle.id);
  };

  const animatedStyle = useAnimatedStyle(() => {
    const scaleValue = scale.value;
    const opacityValue = opacity.value;
    
    // Efeito pulsante baseado no progresso
    const pulseScale = interpolate(
      progress.value,
      [0, 0.7, 1],
      [1, 1, 1.1]
    );
    
    // Mudança de cor baseada no tempo restante
    const colorIntensity = interpolate(
      progress.value,
      [0, 0.5, 0.8, 1],
      [1, 1, 0.7, 0.3]
    );

    return {
      transform: [{ scale: scaleValue * pulseScale }],
      opacity: opacityValue * colorIntensity,
      backgroundColor: circle.color,
      borderColor: `${circle.color}80`, // 50% transparência
    };
  });

  return (
    <AnimatedPressable
      style={[
        styles.circle,
        {
          left: circle.x - circle.radius,
          top: circle.y - circle.radius,
          width: circle.radius * 2,
          height: circle.radius * 2,
          borderRadius: circle.radius,
        },
        animatedStyle,
      ]}
      onPress={handlePress}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    />
  );
}

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});