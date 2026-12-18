import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { trackingFor } from './motion';
import { color, font } from './tokens';

export type Variant =
  | 'display'
  | 'hero'
  | 'stageTitle'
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

/** Tons de texto. O valor sai de `color` na hora de desenhar, então acompanha o modo. */
const tones = {
  ink: 'ink',
  ink2: 'ink2',
  ink3: 'ink3',
  action: 'action',
  positive: 'positive',
  alert: 'alert',
  onAction: 'onAction',
  onDeep: 'onDeep',
  onDeep2: 'onDeep2',
  /** Entradas sobre o palco. */
  positiveOnDeep: 'positiveOnDeep',
  /** Amarelo: só sobre petróleo, nunca sobre fundo claro. */
  puffer: 'puffer',
  onPuffer: 'onPuffer',
} as const satisfies Record<string, keyof typeof color>;

export type Tone = keyof typeof tones;

/** Tamanhos que travam o crescimento com o tamanho de fonte do sistema. */
const maxScale: Partial<Record<Variant, number>> = {
  display: 1.15,
  hero: 1.2,
  stageTitle: 1.2,
  title1: 1.25,
  title2: 1.3,
};

export function T({ variant = 'body', tone = 'ink', tabular, align, style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={maxScale[variant] ?? 1.6}
      style={[
        styles[variant],
        tracked[variant],
        { color: color[tones[tone]] },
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
  /** Título das abas no palco: o tamanho do destaque em Display Bold. */
  stageTitle: { fontFamily: font.displayBold, fontSize: 34, lineHeight: 40 },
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

/** Espaço entre letras por tamanho (títulos apertam), calculado uma vez por variante. */
const tracked = Object.fromEntries(
  (Object.keys(styles) as Variant[]).map((v) => {
    const ls = trackingFor(v, (styles[v] as TextStyle).fontSize ?? 16);
    return [v, ls === undefined ? null : { letterSpacing: ls }];
  }),
) as Record<Variant, TextStyle | null>;
