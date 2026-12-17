import { Appearance, StyleSheet } from 'react-native';

/**
 * Baiu: névoa, barriga e fundo do mar. O amarelo do baiacu é só do mascote, da aba
 * ativa, do botão principal (sobre petróleo ou no modo escuro) e da barra do mês. O
 * vermelho só aparece quando algo passou do limite ou falta dinheiro, sempre com texto
 * explicando. Fonte: guia visual do designer (dezembro de 2026) e, para o escuro, a
 * entrega v2 (`7-modo-escuro/temas.json`).
 */
const light = {
  /** Névoa: fundo das telas. */
  bg: '#E8EEED',
  /** Barriga: listas e áreas de leitura. */
  surface: '#FFFFFF',
  /** Toque e trilhas sobre névoa ou barriga. */
  surfaceHi: '#DCE5E4',
  /** Divisórias e trilhas das barras. */
  line: '#C9D5D4',
  lineStrong: '#A9BBBA',
  /** Fundo do mar: texto, botões e marca. */
  ink: '#0F3238',
  /** Raso: texto secundário. */
  ink2: '#44696C',
  ink3: '#4D7073',
  /** Links, ícones e o que está escolhido num grupo: o mesmo petróleo do texto. */
  action: '#0F3238',
  /** Texto e ícone sobre `action` ou `primary`. */
  onAction: '#FFFFFF',
  actionWash: 'rgba(15, 50, 56, 0.08)',
  /** Fundo do botão principal e do que está marcado (caixa, opção, interruptor). */
  primary: '#0F3238',
  /** Preenchimento das barras. */
  bar: '#0F3238',
  /** Baiacu: o amarelo do mascote e do destaque. */
  puffer: '#E2AE3A',
  pufferShade: '#C18A22',
  /** Texto e ícone sobre o amarelo, nos dois modos. */
  onPuffer: '#0F3238',
  /** Alerta: passou do limite ou falta dinheiro. */
  alert: '#AD3728',
  alertWash: 'rgba(173, 55, 40, 0.10)',
  /** Entradas e ganhos. Escuro o bastante para texto sobre névoa (5,4:1). */
  positive: '#1F6B52',
  /** Áreas em petróleo (boas-vindas, Começar, cabeçalhos). */
  deep: '#0F3238',
  onDeep: '#FFFFFF',
  onDeep2: '#B9CBCA',
  deepTrack: '#2F5358',
  deepLine: 'rgba(255, 255, 255, 0.16)',
  /** Segmentado do iOS: trilho e a opção escolhida (sempre mais clara que o trilho). */
  segTrack: '#DCE5E4',
  segThumb: '#FFFFFF',
  /** Palco: o topo petróleo das abas, onde ficam o Baiu e o número principal. */
  stage: '#0F3238',
  /** Botões e chips de vidro sobre o palco. */
  onStageGlass: 'rgba(255, 255, 255, 0.12)',
  /** Entradas sobre o palco (o verde da névoa não lê sobre petróleo). */
  positiveOnDeep: '#6CC5A0',
  /** Espinhos abertos e fechados do mascote. */
  spine: '#0F3238',
  spineOff: '#A9BBBA',
  spineOffDeep: '#3F6266',
};

export type Palette = { readonly [K in keyof typeof light]: string };

/** Modo escuro do designer: os mesmos nomes, outros valores. */
const dark: Palette = {
  bg: '#0B2328',
  surface: '#143A41',
  surfaceHi: '#1F4B53',
  line: '#2C5960',
  lineStrong: '#3F6266',
  ink: '#EEF4F3',
  ink2: '#A3BCBD',
  ink3: '#A3BCBD',
  action: '#EEF4F3',
  onAction: '#0F3238',
  actionWash: 'rgba(238, 244, 243, 0.08)',
  primary: '#E2AE3A',
  bar: '#CFE0DF',
  puffer: '#E2AE3A',
  pufferShade: '#C18A22',
  onPuffer: '#0F3238',
  alert: '#FF8F7A',
  alertWash: 'rgba(255, 143, 122, 0.14)',
  /** Não veio do designer: o verde do claro, clareado para ler sobre o fundo escuro. */
  positive: '#6CC5A0',
  deep: '#0B2328',
  onDeep: '#EEF4F3',
  onDeep2: '#A3BCBD',
  deepTrack: '#2C5960',
  deepLine: 'rgba(255, 255, 255, 0.16)',
  segTrack: '#143A41',
  segThumb: '#3F6266',
  /** O palco no escuro é a superfície do designer, para se separar da folha (#0B2328). */
  stage: '#143A41',
  onStageGlass: 'rgba(255, 255, 255, 0.10)',
  positiveOnDeep: '#6CC5A0',
  spine: '#FFFFFF',
  spineOff: '#3F6266',
  spineOffDeep: '#3F6266',
};

export type Scheme = 'light' | 'dark';

const palettes: Record<Scheme, Palette> = { light, dark };

/** O modo do aparelho agora. */
export const systemScheme = (): Scheme => (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');

let current: Scheme = systemScheme();

/**
 * As cores do modo em uso. Já nasce no modo do aparelho, antes de qualquer tela; quando
 * o aparelho troca de modo, `applyScheme` muda os valores e a raiz do app remonta as
 * telas (ver `useAppScheme`).
 */
export const color: Palette = { ...palettes[current] };

export const currentScheme = (): Scheme => current;

export function applyScheme(scheme: Scheme) {
  current = scheme;
  Object.assign(color, palettes[scheme]);
}

/**
 * Folha de estilos que acompanha o modo: igual a `StyleSheet.create`, mas monta os
 * estilos na primeira leitura de cada modo, e não quando o arquivo carrega.
 */
type Sheet = Parameters<typeof StyleSheet.create>[0];

export function themed<S extends Sheet>(make: () => S): Readonly<S> {
  const cache: Partial<Record<Scheme, Readonly<S>>> = {};
  return new Proxy({} as Readonly<S>, {
    get: (_, key) => (cache[current] ??= StyleSheet.create(make()))[key as keyof S],
  });
}

/** O mascote não muda de cor no escuro, só os espinhos (`spine`, `spineOff`). */
export const mascot = {
  body: '#E2AE3A',
  shade: '#C18A22',
  belly: '#FFFFFF',
  /** Olhos, boca e a nota na barriga. */
  feature: '#0F3238',
  /** Dobras da barriga. */
  fold: '#A9BBBA',
  /** Espinhos abertos sobre petróleo. */
  spineDeep: '#FFFFFF',
} as const;

/** Red Hat Display para valores e títulos; Red Hat Text para todo o resto. */
export const font = {
  displayBold: 'RedHatDisplay-Bold',
  display: 'RedHatDisplay-SemiBold',
  displayMedium: 'RedHatDisplay-Medium',
  text: 'RedHatText-Regular',
  textMedium: 'RedHatText-Medium',
  textSemi: 'RedHatText-SemiBold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  x3: 32,
  x4: 40,
  x5: 56,
} as const;

/** Margem lateral de toda tela. */
export const gutter = 24;

export const radius = {
  tile: 10,
  plate: 22,
  /** A folha que sobe por cima do palco. */
  sheet: 32,
  pill: 999,
} as const;
