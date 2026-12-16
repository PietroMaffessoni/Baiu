import * as Haptics from 'expo-haptics';
import { useEffect, useId, useMemo, type ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Text as SvgText } from 'react-native-svg';

import { moodOf, type Mood } from '@/lib/folego';
import { color, font, mascot } from '@/theme/tokens';
import { baiuHeight, drawScore, FIN_PATH, geo, VB, viewBox } from './geometry';

export { baiuHeight } from './geometry';

/** Sem o anel de espinhos, a caixa fecha no corpo e nas nadadeiras (mesma proporção). */
const TINY_VIEWBOX = '-123 -112 246 224';

type Props = {
  /** Fôlego de 0 a 100. Define corpo, expressão e espinhos. */
  score: number;
  /** Largura da caixa de desenho em px. */
  width?: number;
  /** Sem animação (miniaturas, legenda). */
  still?: boolean;
  /** Humor da legenda (a fala para leitores de tela usa este). */
  mood?: Mood;
  interactive?: boolean;
  /** Mostra a nota na barriga. */
  showScore?: boolean;
  /** Sobre fundo petróleo: espinhos brancos. */
  onDeep?: boolean;
};

export function Baiu({ score, width = 180, still, mood: forced, interactive = false, showScore, onDeep }: Props) {
  const mood = forced ?? moodOf(score).mood;
  const reduce = useReducedMotion();
  const animate = !still && !reduce;

  const H = baiuHeight(width);
  const f = width / VB.w;
  const g = useMemo(() => geo(drawScore(score)), [score]);
  const clip = `baiu-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  // o corpo não muda de cor no escuro, só os espinhos
  const spineOn = onDeep ? mascot.spineDeep : color.spine;
  const spineOff = onDeep ? color.spineOffDeep : color.spineOff;

  const grow = useSharedValue(animate ? 0.86 : 1);
  const puff = useSharedValue(0);
  const bob = useSharedValue(0);
  const fin = useSharedValue(0);
  const blink = useSharedValue(1);

  // infla uma vez ao aparecer
  useEffect(() => {
    if (!animate) {
      grow.set(1);
      return;
    }
    grow.set(withDelay(120, withSpring(1, { damping: 8, stiffness: 90 })));
  }, [animate, grow]);

  useEffect(() => {
    if (!animate) {
      bob.set(0);
      fin.set(0);
      blink.set(1);
      return;
    }
    const sine = Easing.inOut(Easing.sin);
    // boia devagar, como peixe parado na água; murcho mal se mexe
    bob.set(
      withSequence(
        withTiming(-1, { duration: 1500, easing: sine }),
        withRepeat(withTiming(1, { duration: mood === 'murcho' ? 4200 : 3000, easing: sine }), -1, true),
      ),
    );
    fin.set(withRepeat(withTiming(1, { duration: mood === 'murcho' ? 1500 : 800, easing: sine }), -1, true));
    blink.set(
      withRepeat(
        withSequence(withDelay(3600, withTiming(0.08, { duration: 80 })), withTiming(1, { duration: 130 })),
        -1,
        false,
      ),
    );
    return () => {
      [bob, fin, blink].forEach(cancelAnimation);
    };
  }, [animate, mood, bob, fin, blink]);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bob.get() * H * 0.02 }],
  }));

  // só o corpo cresce; o anel de espinhos fica parado
  const bodyStyle = useAnimatedStyle(() => ({
    transform: [{ scale: grow.get() * (1 + 0.08 * puff.get()) }],
  }));

  // nadadeiras giram em torno da raiz
  const finPivot = (side: 1 | -1) => ({ x: (side * g.fin.x - VB.x) * f - width / 2, y: (g.fin.y - VB.y) * f - H / 2 });
  const pr = finPivot(1);
  const pl = finPivot(-1);
  const finRStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: pr.x },
      { translateY: pr.y },
      { rotate: `${-6 + fin.get() * 12 - puff.get() * 10}deg` },
      { translateX: -pr.x },
      { translateY: -pr.y },
    ],
  }));
  const finLStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: pl.x },
      { translateY: pl.y },
      { rotate: `${6 - fin.get() * 12 + puff.get() * 10}deg` },
      { translateX: -pl.x },
      { translateY: -pl.y },
    ],
  }));

  const eyeY = (g.eye.y - VB.y) * f - H / 2;
  const eyeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: eyeY }, { scaleY: puff.get() > 0.5 ? 1 : blink.get() }, { translateY: -eyeY }],
  }));

  const onIn = () => {
    puff.set(withSpring(1, { damping: 7, stiffness: 180 }));
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  };
  const onOut = () => {
    puff.set(withSpring(0, { damping: 10, stiffness: 120 }));
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  };

  const label = `Baiu, ${moodOf(score).label.toLowerCase()}. Fôlego ${score}.`;
  // até 60 px o guia pede o Baiu sem espinhos, com o corpo ocupando a caixa
  const tiny = width <= 60;
  const layer = (children: ReactNode) => (
    <Svg width={width} height={H} viewBox={tiny ? TINY_VIEWBOX : viewBox} style={StyleSheet.absoluteFill}>
      {children}
    </Svg>
  );

  const fish = (
    <>
      {tiny
        ? null
        : layer(
            <>
              <Path d={g.off} stroke={spineOff} strokeWidth={5.5} strokeLinecap="round" fill="none" />
              <Path d={g.on} stroke={spineOn} strokeWidth={5.5} strokeLinecap="round" fill="none" />
            </>,
          )}
      <Animated.View style={[StyleSheet.absoluteFill, bodyStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, finRStyle]}>
          {layer(
            <Path
              d={FIN_PATH}
              transform={`translate(${g.fin.x} ${g.fin.y}) rotate(${g.fin.rotate}) scale(${g.fin.scale})`}
              fill={mascot.body}
            />,
          )}
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, finLStyle]}>
          {layer(
            <Path
              d={FIN_PATH}
              transform={`translate(${-g.fin.x} ${g.fin.y}) scale(-1 1) rotate(${g.fin.rotate}) scale(${g.fin.scale})`}
              fill={mascot.body}
            />,
          )}
        </Animated.View>
        {layer(
          <>
            <Defs>
              <ClipPath id={clip}>
                <Path d={g.body} />
              </ClipPath>
            </Defs>
            <Path d={g.body} fill={mascot.body} />
            <Path d={g.belly} fill={mascot.belly} clipPath={`url(#${clip})`} />
            {g.sad ? (
              <Path d={g.fold} fill="none" stroke={mascot.fold} strokeWidth={3} strokeLinecap="round" />
            ) : null}
            {g.puff ? (
              <G>
                <Ellipse cx={0} cy={g.mouthY} rx={4.6} ry={5.2} fill={mascot.feature} />
                <Path d={g.cheek} fill="none" stroke={mascot.shade} strokeWidth={3.4} strokeLinecap="round" />
              </G>
            ) : (
              <Path d={g.mouth} fill="none" stroke={mascot.feature} strokeWidth={4} strokeLinecap="round" />
            )}
            {showScore ? (
              <SvgText
                x={0}
                y={g.numberY}
                textAnchor="middle"
                fontFamily={font.displayBold}
                fontSize={g.numberSize}
                fill={mascot.feature}>
                {String(Math.round(score))}
              </SvgText>
            ) : null}
          </>,
        )}
        <Animated.View style={[StyleSheet.absoluteFill, eyeStyle]}>
          {layer(
            <>
              {([1, -1] as const).map((side) => (
                <G
                  key={side}
                  transform={`translate(${side * g.eye.x} ${g.eye.y}) scale(${g.eye.scale})`}>
                  <Circle r={10} fill={mascot.feature} />
                  <Circle cx={3.2} cy={-3.6} r={2.8} fill={mascot.belly} />
                  {g.sad ? (
                    <Path
                      d={side === 1 ? 'M-9 -20 L9 -15' : 'M-9 -15 L9 -20'}
                      stroke={mascot.feature}
                      strokeWidth={4}
                      strokeLinecap="round"
                    />
                  ) : null}
                </G>
              ))}
            </>,
          )}
        </Animated.View>
      </Animated.View>
    </>
  );

  return (
    <Animated.View style={[{ width, height: H }, floatStyle]}>
      {interactive ? (
        <Pressable
          onPressIn={onIn}
          onPressOut={onOut}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint="Segure para o Baiu estufar"
          style={StyleSheet.absoluteFill}>
          {fish}
        </Pressable>
      ) : (
        <View accessible accessibilityRole="image" accessibilityLabel={label} style={StyleSheet.absoluteFill}>
          {fish}
        </View>
      )}
    </Animated.View>
  );
}
