/**
 * Baiu: névoa, barriga e fundo do mar. O amarelo do baiacu é só do mascote, da aba
 * ativa, do botão principal sobre petróleo e da barra do mês. O vermelho só aparece
 * quando algo passou do limite ou falta dinheiro, sempre com texto explicando.
 * Fonte: guia visual do designer (dezembro de 2026).
 */
export const color = {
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
  /** Botões, links e marcas de estado: o mesmo petróleo do texto. */
  action: '#0F3238',
  onAction: '#FFFFFF',
  actionWash: 'rgba(15, 50, 56, 0.08)',
  /** Baiacu: o amarelo do mascote e do destaque. */
  puffer: '#E2AE3A',
  pufferShade: '#C18A22',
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
  /** Espinhos ainda fechados do mascote. */
  spineOff: '#A9BBBA',
  spineOffDeep: '#3F6266',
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
  plate: 16,
  pill: 999,
} as const;
