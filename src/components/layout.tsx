import { Link, useIsFocused, useScrollToTop, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState, type ReactNode } from 'react';
import {
  Pressable,
  useWindowDimensions,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { STAGE_BOTTOM_SPACE } from '@/lib/tab-bar';
import { compactBarTouches, depth, stageProgress } from '@/theme/motion';
import { T } from '@/theme/text';
import { color, gutter, radius, themed } from '@/theme/tokens';
import { Icon } from './icon';
import { PressableScale } from './pressable-scale';

type StageScreenProps = {
  /** Conteúdo do palco, já sobre petróleo. */
  stage: ReactNode;
  /** Título curto da barra compacta que aparece quando a folha cobre o palco. */
  compactTitle: string;
  /** Ações à direita da barra compacta. */
  compactRight?: ReactNode;
  refreshControl?: ScrollViewProps['refreshControl'];
  /** A rolagem chegou perto do fim: hora de desenhar mais linhas de uma lista longa. */
  onNearEnd?: () => void;
  /** Conteúdo da folha. */
  children: ReactNode;
};

/**
 * Tela da Palco: o palco petróleo no topo e a folha névoa que sobe por cima dele.
 * Ao rolar, o palco anda na metade da velocidade e esmaece; quando a folha chega ao topo,
 * uma barra compacta petróleo assume com um título curto. Tudo segue a rolagem quadro a quadro.
 */
export function StageScreen({ stage, compactTitle, compactRight, refreshControl, onNearEnd, children }: StageScreenProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const focused = useIsFocused();
  const y = useSharedValue(0);
  const stageH = useSharedValue(360);
  const [compact, setCompact] = useState(false);
  // tocar de novo na aba ativa volta ao topo, como na barra do sistema
  const scrollRef = useRef<Animated.ScrollView>(null);
  useScrollToTop(scrollRef);

  const barH = insets.top + 48;
  /** Altura do conteúdo no último aviso de fim: só avisa de novo depois que ele crescer. */
  const askedAt = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
    if (!onNearEnd || !e.contentSize || !e.layoutMeasurement) return;
    const h = e.contentSize.height;
    // a lista recomeçou (outro período ou filtro) e ficou mais curta
    if (h < askedAt.get()) askedAt.set(0);
    if (h > askedAt.get() && e.contentOffset.y + e.layoutMeasurement.height * 3 >= h) {
      askedAt.set(h);
      scheduleOnRN(onNearEnd);
    }
  });

  useAnimatedReaction(
    () => y.get() > stageH.get() - barH - 8,
    (on, prev) => {
      if (on !== prev) scheduleOnRN(setCompact, on);
    },
  );

  const stageStyle = useAnimatedStyle(() => {
    if (reduce) return {};
    const off = Math.max(0, y.get());
    return {
      transform: [{ translateY: off * 0.5 }],
      opacity: 1 - stageProgress(off, 0, stageH.get() * 0.8),
    };
  });

  const barStyle = useAnimatedStyle(() => ({
    opacity: stageProgress(y.get(), stageH.get() - barH - 24, 24),
  }));

  return (
    <View style={styles.stageRoot}>
      {focused ? <StatusBar style="light" /> : null}
      <Animated.ScrollView
        ref={scrollRef}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.stageScroll}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}>
        <Animated.View
          style={[{ paddingTop: insets.top + 6 }, stageStyle]}
          onLayout={(e) => stageH.set(e.nativeEvent.layout.height)}>
          {stage}
        </Animated.View>
        <View style={[styles.sheet, depth.sheet, { minHeight: height, paddingBottom: insets.bottom + STAGE_BOTTOM_SPACE }]}>
          {children}
          {/* rolar além do fim mostra névoa, não o petróleo do fundo */}
          <View style={styles.sheetTail} />
        </View>
      </Animated.ScrollView>
      <Animated.View
        style={[styles.compactBar, { height: barH, paddingTop: insets.top }, barStyle]}
        pointerEvents={compactBarTouches(compact)}
        accessibilityElementsHidden={!compact}
        importantForAccessibility={compact ? 'auto' : 'no-hide-descendants'}>
        <T variant="title3" tone="onDeep" numberOfLines={1} style={styles.compactTitle}>
          {compactTitle}
        </T>
        {compactRight ? <View style={styles.compactRight}>{compactRight}</View> : null}
      </Animated.View>
    </View>
  );
}

export function Section({
  title,
  link,
  linkLabel = 'Ver tudo',
  children,
  style,
  bleed,
}: {
  title: string;
  link?: Href;
  linkLabel?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Conteúdo vai de borda a borda; o título continua na margem. */
  bleed?: boolean;
}) {
  return (
    <View style={[styles.section, bleed && { paddingHorizontal: 0 }, style]}>
      <View style={[styles.sectionHead, bleed && { paddingHorizontal: gutter }]}>
        <T variant="title2" accessibilityRole="header">
          {title}
        </T>
        {link ? (
          <Link href={link} asChild>
            <Pressable hitSlop={10} style={styles.link} accessibilityRole="link">
              <T variant="calloutStrong" tone="action">
                {linkLabel}
              </T>
              <Icon name="chevron" size={13} tint={color.action} weight="semibold" />
            </Pressable>
          </Link>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Placa: área de leitura em branco (barriga) sobre a névoa, com o relevo da Palco. Tocável com `onPress`. */
export function Plate({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  if (onPress) {
    return (
      <PressableScale
        kind="plate"
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[styles.plate, depth.plate(), style]}>
        {children}
      </PressableScale>
    );
  }
  return (
    <View style={[styles.plate, depth.plate(), style]} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}

export function Rule({ inset = 0 }: { inset?: number }) {
  return <View style={[styles.rule, { marginLeft: inset }]} />;
}

export function DemoNote() {
  return (
    <View style={styles.demo}>
      <View style={styles.demoDot} />
      <T variant="micro" tone="ink3">
        Dados de demonstração, salvos só neste aparelho
      </T>
    </View>
  );
}

const styles = themed(() => ({
  stageRoot: { flex: 1, backgroundColor: color.stage },
  stageScroll: { flex: 1, backgroundColor: color.stage },
  sheet: {
    backgroundColor: color.bg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderCurve: 'continuous',
    paddingTop: 22,
  },
  // ancorada pelo bottom: no app, top '100%' conta só a altura sem os paddings e cobria os últimos 22 pt da folha
  sheetTail: { position: 'absolute', left: 0, right: 0, bottom: -1000, height: 1000, backgroundColor: color.bg },
  compactBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: color.stage,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: gutter - 4,
  },
  compactTitle: { textAlign: 'center', flexShrink: 1 },
  compactRight: { position: 'absolute', right: gutter - 8, bottom: 2, flexDirection: 'row', gap: 6 },
  section: { marginTop: 32, paddingHorizontal: gutter },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 32 },
  plate: {
    backgroundColor: color.surface,
    borderRadius: radius.plate,
    borderCurve: 'continuous',
  },
  rule: { height: 1, backgroundColor: color.line },
  demo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 40 },
  demoDot: { width: 6, height: 6, borderRadius: 3, borderWidth: 1, borderColor: color.ink3 },
}));
