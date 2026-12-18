import { Link, useIsFocused, type Href } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState, type ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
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
  /** Conteúdo da folha. */
  children: ReactNode;
};

/**
 * Tela da Palco: o palco petróleo no topo e a folha névoa que sobe por cima dele.
 * Ao rolar, o palco anda na metade da velocidade e esmaece; quando a folha chega ao topo,
 * uma barra compacta petróleo assume com um título curto. Tudo segue a rolagem quadro a quadro.
 */
export function StageScreen({ stage, compactTitle, compactRight, refreshControl, children }: StageScreenProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const focused = useIsFocused();
  const y = useSharedValue(0);
  const stageH = useSharedValue(360);
  const [compact, setCompact] = useState(false);

  const barH = insets.top + 48;
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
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
        <View style={[styles.sheet, depth.sheet, { minHeight: height, paddingBottom: insets.bottom + 110 }]}>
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

type ScreenProps = ScrollViewProps & {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
  /** Sem padding de topo (telas com fundo próprio). */
  bare?: boolean;
};

/** Tela de aba: título grande da marca, rolagem e respiro para a barra de abas. */
export function Screen({ title, subtitle, right, children, bare, contentContainerStyle, ...rest }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.screen}
      contentInsetAdjustmentBehavior="never"
      contentContainerStyle={[
        { paddingTop: bare ? 0 : insets.top + 12, paddingBottom: insets.bottom + 110 },
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      {...rest}>
      {title ? (
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <T variant="title1" accessibilityRole="header">
              {title}
            </T>
            {subtitle ? (
              <T variant="callout" tone="ink2" style={{ marginTop: 2 }}>
                {subtitle}
              </T>
            ) : null}
          </View>
          {right}
        </View>
      ) : null}
      {children}
    </ScrollView>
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
  screen: { flex: 1, backgroundColor: color.bg },
  stageRoot: { flex: 1, backgroundColor: color.stage },
  stageScroll: { flex: 1, backgroundColor: color.stage },
  sheet: {
    backgroundColor: color.bg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    borderCurve: 'continuous',
    paddingTop: 22,
  },
  sheetTail: { position: 'absolute', left: 0, right: 0, top: '100%', height: 1000, backgroundColor: color.bg },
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: gutter,
    marginBottom: 20,
    gap: 12,
  },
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
