import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { T } from '@/theme/text';
import { color, currentScheme, radius, themed } from '@/theme/tokens';
import { Icon, type IconName } from './icon';

type Props = {
  label: string;
  onPress?: () => void;
  /** accent: amarelo, só sobre fundo petróleo. onDeep: texto branco sobre petróleo. */
  kind?: 'primary' | 'accent' | 'secondary' | 'quiet' | 'onDeep' | 'danger';
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

export function Button({ label, onPress, kind = 'primary', icon, disabled, loading, style, accessibilityHint }: Props) {
  const fg = color[FG[kind]];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
        onPress?.();
      }}
      android_ripple={{ color: ripple(kind), borderless: false }}
      style={({ pressed }) => [
        styles.base,
        styles[kind],
        pressed && styles.pressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}>
      <View style={styles.inner}>
        {loading ? (
          <ActivityIndicator color={fg} />
        ) : icon ? (
          <Icon name={icon} size={18} tint={fg} weight="semibold" />
        ) : null}
        <T variant="bodyStrong" style={[styles.label, { color: fg }]}>
          {label}
        </T>
      </View>
    </Pressable>
  );
}

/** Botão redondo de ícone, 44pt, para barras de topo. */
export function IconButton({
  icon,
  label,
  onPress,
  tint = color.ink,
  children,
}: {
  icon: IconName;
  label: string;
  onPress?: () => void;
  tint?: string;
  children?: ReactNode;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.iconBtn, pressed && { backgroundColor: color.surfaceHi }]}>
      <Icon name={icon} size={19} tint={tint} />
      {children}
    </Pressable>
  );
}

/** Cor do texto de cada tipo; o valor sai de `color` na hora, então acompanha o modo. */
const FG = {
  primary: 'onAction',
  accent: 'onPuffer',
  secondary: 'ink',
  quiet: 'action',
  onDeep: 'onDeep',
  danger: 'alert',
} as const satisfies Record<NonNullable<Props['kind']>, keyof typeof color>;

const LIGHT_RIPPLE = 'rgba(255,255,255,0.14)';
const DARK_RIPPLE = 'rgba(15,50,56,0.14)';

function ripple(kind: NonNullable<Props['kind']>) {
  if (kind === 'onDeep') return LIGHT_RIPPLE;
  // no escuro o botão principal é amarelo: a onda é petróleo, como no botão amarelo do claro
  if (kind === 'primary') return currentScheme() === 'dark' ? DARK_RIPPLE : LIGHT_RIPPLE;
  if (kind === 'accent') return DARK_RIPPLE;
  return color.actionWash;
}

const styles = themed(() => ({
  base: {
    minHeight: 56,
    borderRadius: radius.pill,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontSize: 17, lineHeight: 24 },
  primary: { backgroundColor: color.primary },
  accent: { backgroundColor: color.puffer },
  secondary: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
  quiet: { backgroundColor: 'transparent', minHeight: 44, paddingHorizontal: 12 },
  onDeep: { backgroundColor: 'transparent', minHeight: 44, paddingHorizontal: 12 },
  danger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: color.alert },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.4 },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
}));
