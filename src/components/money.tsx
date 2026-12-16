import { StyleSheet, Text, View } from 'react-native';

import { useStore } from '@/store/store';
import { brl, HIDDEN } from '@/lib/money';
import { T, type Tone, type Variant } from '@/theme/text';
import { color, font } from '@/theme/tokens';

type Props = {
  value: number;
  variant?: Variant;
  tone?: Tone;
  sign?: 'auto' | 'always' | 'never';
  /** Entradas ficam no verde de entrada automaticamente. */
  colorize?: boolean;
  align?: 'left' | 'right' | 'center';
};

/** Valor em reais que respeita o modo privado. */
export function Money({ value, variant = 'body', tone = 'ink', sign = 'auto', colorize, align }: Props) {
  const { state } = useStore();
  const text = state.settings.hideValues ? HIDDEN : brl(value, { sign });
  const finalTone = colorize && value > 0 && !state.settings.hideValues ? 'positive' : tone;
  return (
    <T
      variant={variant}
      tone={finalTone}
      tabular
      align={align}
      numberOfLines={1}
      adjustsFontSizeToFit
      minimumFontScale={0.7}>
      {text}
    </T>
  );
}

/** O número grande do guia: "R$ 4.420,70" numa linha, Red Hat Display 700. */
export function BigMoney({
  value,
  size = 44,
  accessibilityLabel,
  onDeep,
}: {
  value: number;
  size?: number;
  accessibilityLabel?: string;
  /** Sobre fundo petróleo: branco. */
  onDeep?: boolean;
}) {
  const { state } = useStore();
  const hidden = state.settings.hideValues;
  const style = [
    styles.big,
    { fontSize: size, lineHeight: Math.round(size * 1.15), letterSpacing: -0.03 * size },
    onDeep && { color: color.onDeep },
  ];
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={hidden ? 'Valores ocultos' : (accessibilityLabel ?? brl(value))}>
      <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={style}>
        {hidden ? HIDDEN : brl(value)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline' },
  big: { fontFamily: font.displayBold, color: color.ink, fontVariant: ['tabular-nums'] },
});
