import { Text, View } from 'react-native';

import { useStore } from '@/store/store';
import { bigMoneyText, brl, HIDDEN } from '@/lib/money';
import { T, type Tone, type Variant } from '@/theme/text';
import { color, font, themed } from '@/theme/tokens';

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

/**
 * O número grande: "R$ 16.563" em Red Hat Display 700, apertado, e ",35" menor na cor de apoio.
 * `onDeep`: sobre o palco (branco, centavos em onDeep2).
 */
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
  const { main, cents } = bigMoneyText(value, hidden);
  const style = [
    styles.big,
    { fontSize: size, lineHeight: Math.round(size * 1.15), letterSpacing: -0.04 * size },
    onDeep && { color: color.onDeep },
  ];
  const small = Math.round(size * 0.6);
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={hidden ? 'Valores ocultos' : (accessibilityLabel ?? brl(value))}>
      <Text allowFontScaling={false} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={style}>
        {main}
        {cents ? (
          <Text style={{ fontSize: small, letterSpacing: -0.02 * small, color: onDeep ? color.onDeep2 : color.ink2 }}>
            {cents}
          </Text>
        ) : null}
      </Text>
    </View>
  );
}

const styles = themed(() => ({
  row: { flexDirection: 'row', alignItems: 'baseline' },
  big: { fontFamily: font.displayBold, color: color.ink, fontVariant: ['tabular-nums'] },
}));
