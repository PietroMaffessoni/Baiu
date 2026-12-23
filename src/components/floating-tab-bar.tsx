import { usePathname } from 'expo-router';
import { TabList, TabSlot, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { useEffect, useState, type Ref } from 'react';
import { StyleSheet, View, type ViewInstance } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tick } from '@/lib/haptics';
import { pillX, tabBarFrame } from '@/lib/tab-bar';
import { depth, springs } from '@/theme/motion';
import { T } from '@/theme/text';
import { color, radius, themed } from '@/theme/tokens';
import { Icon, type IconName } from './icon';
import { PressableScale } from './pressable-scale';

const TABS: readonly { name: string; href: '/' | '/contas' | '/extrato'; label: string; icon: IconName }[] = [
  { name: 'index', href: '/', label: 'Início', icon: 'home' },
  { name: 'contas', href: '/contas', label: 'Contas', icon: 'bank' },
  { name: 'extrato', href: '/extrato', label: 'Extrato', icon: 'receipt' },
];

/** Respiro entre a borda da cápsula e a pílula. */
const INSET = 6;

/**
 * Barra de abas flutuante (Android e web): cápsula com o mesmo respiro dos lados e de baixo,
 * acima da linha de gestos, e a pílula amarela do guia deslizando até a aba ativa.
 * No iPhone fica a barra do sistema (app-tabs.tsx).
 */
export function FloatingTabs() {
  const insets = useSafeAreaInsets();
  const frame = tabBarFrame(insets.bottom);
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const [width, setWidth] = useState(0);

  // fora das abas (uma tela empilhada por cima), a pílula fica onde estava
  const found = TABS.findIndex((t) => t.href === pathname);
  const [active, setActive] = useState(Math.max(0, found));
  if (found >= 0 && found !== active) setActive(found);

  const inner = Math.max(0, width - INSET * 2);
  const x = useSharedValue(0);
  useEffect(() => {
    const to = pillX(active, TABS.length, inner);
    x.set(reduce ? to : withSpring(to, springs.ui));
  }, [active, inner, reduce, x]);
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <Tabs style={styles.root} options={{ backBehavior: 'firstRoute' }}>
      <TabSlot style={styles.root} />
      <TabList
        accessibilityRole="tablist"
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[
          styles.bar,
          depth.plate(),
          { left: frame.side, right: frame.side, bottom: frame.bottom, height: frame.height },
        ]}>
        {width > 0 ? <Animated.View style={[styles.pill, { width: inner / TABS.length }, pillStyle]} /> : null}
        {TABS.map((t) => (
          <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
            <TabButton icon={t.icon} label={t.label} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

// O expo-router ainda tipa o ref do gatilho com o tipo antigo de View; aqui ele chega como a view nativa.
type TabButtonProps = Omit<TabTriggerSlotProps, 'ref' | 'children'> & {
  ref?: Ref<ViewInstance>;
  icon: IconName;
  label: string;
};

function TabButton({ isFocused, icon, label, onPressIn, ...props }: TabButtonProps) {
  const tint = isFocused ? color.onPuffer : color.ink2;
  return (
    <PressableScale
      {...props}
      kind="button"
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      accessibilityLabel={label}
      onPressIn={(e) => {
        if (!isFocused) tick();
        onPressIn?.(e);
      }}
      style={styles.tab}>
      <View style={styles.tabInner}>
        <Icon name={icon} size={22} tint={tint} weight={isFocused ? 'semibold' : 'medium'} />
        <T
          variant={isFocused ? 'captionStrong' : 'caption'}
          numberOfLines={1}
          maxFontSizeMultiplier={1.2}
          style={[styles.label, { color: tint }]}>
          {label}
        </T>
      </View>
    </PressableScale>
  );
}

const styles = themed(() => ({
  root: { flex: 1 },
  bar: {
    position: 'absolute',
    flexDirection: 'row',
    padding: INSET,
    // a cor da placa, quase opaca: sem desfoque, mais transparência deixa o texto de baixo brigar com os rótulos
    backgroundColor: `${color.surface}F7`,
    // no escuro a sombra some e a cápsula tem a cor das placas: o fio de borda separa as duas
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: color.line,
    borderRadius: radius.pill,
    borderCurve: 'continuous',
  },
  pill: {
    position: 'absolute',
    top: INSET,
    bottom: INSET,
    left: INSET,
    borderRadius: radius.pill,
    borderCurve: 'continuous',
    backgroundColor: color.puffer,
  },
  tab: { flex: 1, minHeight: 48 },
  tabInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  label: { fontSize: 12, lineHeight: 15 },
}));
