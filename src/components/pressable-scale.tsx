import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { pressFeedback, pressOpacity, springs, type PressKind } from '@/theme/motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type Props = Omit<PressableProps, 'style'> & { kind: PressKind; style?: StyleProp<ViewStyle> };

/**
 * Toque da Palco: encolhe no instante em que o dedo encosta e volta numa mola sem quique,
 * sempre a partir do valor da tela (interromper no meio não pula).
 */
export function PressableScale({ kind, style, onPressIn, onPressOut, ...rest }: Props) {
  const reduce = useReducedMotion();
  const fb = pressFeedback(kind, reduce);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  // a opacidade de quem chamou (botão desativado: 0,4) é a base; o toque só multiplica
  const base = StyleSheet.flatten(style)?.opacity;
  const animated = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
    opacity: pressOpacity(base as number | undefined, opacity.get()),
  }));

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e) => {
        const t = { duration: 90, easing: Easing.bezier(0.23, 1, 0.32, 1) };
        scale.set(withTiming(fb.scale, t));
        opacity.set(withTiming(fb.opacity, t));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.set(withSpring(1, springs.ui));
        opacity.set(withSpring(1, springs.ui));
        onPressOut?.(e);
      }}
      style={[style, animated]}
    />
  );
}
