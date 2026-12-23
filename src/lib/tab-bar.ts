/**
 * Medidas da barra de abas flutuante (Android e web): uma cápsula com o mesmo
 * respiro dos lados e de baixo, acima da linha de gestos ou dos botões do sistema.
 */
export const TAB_BAR = { height: 64, margin: 12 } as const;

/** Espaço livre no fim de cada tela de aba, além do inset de baixo: maior que a cápsula. */
export const STAGE_BOTTOM_SPACE = 110;

export function tabBarFrame(insetBottom: number): { height: number; bottom: number; side: number; footprint: number } {
  const bottom = insetBottom + TAB_BAR.margin;
  return { height: TAB_BAR.height, bottom, side: TAB_BAR.margin, footprint: bottom + TAB_BAR.height };
}

/** Onde a pílula da aba `index` começa, numa cápsula de largura útil `width` com `count` abas. */
export function pillX(index: number, count: number, width: number): number {
  'worklet';
  return (index * width) / count;
}
