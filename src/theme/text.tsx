import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { color, font } from './tokens';

export type Variant =
  | 'display'
  | 'hero'
  | 'title1'
  | 'title2'
  | 'title3'
  | 'body'
  | 'bodyStrong'
  | 'callout'
  | 'calloutStrong'
  | 'caption'
  | 'captionStrong'
  | 'micro';

type Props = TextProps & {
  variant?: Variant;
  tone?: Tone;
  /** Algarismos de largura fixa, para valores que precisam alinhar. */
  tabular?: boolean;
  align?: TextStyle['textAlign'];
};

export const tones = {
  ink: color.ink,
  ink2: color.ink2,
  ink3: color.ink3,
  action: color.action,
  positive: color.positive,
  alert: color.alert,
  onAction: color.onAction,
  onDeep: color.onDeep,
  onDeep2: color.onDeep2,
  /** Amarelo: só sobre petróleo, nunca sobre fundo claro. */
  puffer: color.puffer,
} as const;

export type Tone = keyof typeof tones;

/** Tamanhos que travam o crescimento com o tamanho de fonte do sistema. */
const maxScale: Partial<Record<Variant, number>> = {
  display: 1.15,
  hero: 1.2,
  title1: 1.25,
  title2: 1.3,
};

export function T({ variant = 'body', tone = 'ink', tabular, align, style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={maxScale[variant] ?? 1.6}
      style={[
        styles[variant],
        { color: tones[tone] },
        tabular && styles.tabular,
        align ? { textAlign: align } : null,
        style,
      ]}
      {...rest}
    />
  );
}

/**
 * Escala do guia: Display 700 para o saldo, Display 600 para títulos e valores,
 * Text para todo o resto. Cada peso é um arquivo próprio (o Android não escolhe
 * peso pela família), por isso nenhum estilo usa fontWeight.
 */
export const styles = StyleSheet.create({
  display: { fontFamily: font.displayBold, fontSize: 44, lineHeight: 50, letterSpacing: -1.3 },
  hero: { fontFamily: font.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.7 },
  title1: { fontFamily: font.display, fontSize: 28, lineHeight: 33, letterSpacing: -0.55 },
  title2: { fontFamily: font.display, fontSize: 20, lineHeight: 25 },
  title3: { fontFamily: font.display, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: font.text, fontSize: 16, lineHeight: 22 },
  bodyStrong: { fontFamily: font.textSemi, fontSize: 16, lineHeight: 22 },
  callout: { fontFamily: font.text, fontSize: 15, lineHeight: 21 },
  calloutStrong: { fontFamily: font.textSemi, fontSize: 15, lineHeight: 21 },
  caption: { fontFamily: font.text, fontSize: 13, lineHeight: 18 },
  captionStrong: { fontFamily: font.textSemi, fontSize: 13, lineHeight: 18 },
  micro: { fontFamily: font.textMedium, fontSize: 12, lineHeight: 16, letterSpacing: 0.1 },
  tabular: { fontVariant: ['tabular-nums'] },
});
