import type { ViewStyle } from 'react-native';

import type { Variant } from './text';
import { currentScheme } from './tokens';

/**
 * Palco: os números de movimento, toque e profundidade num lugar só.
 * Molas no vocabulário da Apple (amortecimento + resposta); no Reanimated,
 * `dampingRatio` é o amortecimento e `duration` a duração percebida em ms.
 */
export const springs = {
  /** Padrão: criticamente amortecida, sem passar do ponto. */
  ui: { dampingRatio: 1, duration: 350 },
  /** Só depois de um gesto com impulso: um pouco de quique. */
  momentum: { dampingRatio: 0.8, duration: 300 },
  /** Mudança de dado (o Baiu enchendo): calma, sem quique. */
  level: { dampingRatio: 1, duration: 400 },
} as const;

const pressScale = { button: 0.97, plate: 0.98, row: 0.98, icon: 0.92 } as const;
export type PressKind = keyof typeof pressScale;

/** Como algo responde ao toque. Com Reduzir Movimento, escurece em vez de encolher. */
export function pressFeedback(kind: PressKind, reduceMotion: boolean): { scale: number; opacity: number } {
  return reduceMotion ? { scale: 1, opacity: 0.7 } : { scale: pressScale[kind], opacity: 1 };
}

/** Espaço entre letras por tamanho, em fração do corpo: texto grande aperta, leitura fica como está. */
const tracking: Partial<Record<Variant, number>> = {
  display: -0.04,
  hero: -0.03,
  stageTitle: -0.03,
  title1: -0.03,
  title2: -0.02,
};

export function trackingFor(variant: Variant, fontSize: number): number | undefined {
  const k = tracking[variant];
  return k === undefined ? undefined : k * fontSize;
}

/** Opacidade final do toque: multiplica a de quem chamou (um botão desativado continua apagado). */
export function pressOpacity(base: number | undefined, pressed: number): number {
  'worklet';
  return (base ?? 1) * pressed;
}

/** A barra compacta, quando aparece, segura o toque como uma barra do iOS; escondida, deixa passar. */
export function compactBarTouches(compact: boolean): 'auto' | 'none' {
  return compact ? 'auto' : 'none';
}

/** Quanto de um trecho da rolagem já passou: 0 antes de `start`, 1 depois de `start + span`. */
export function stageProgress(offsetY: number, start: number, span: number): number {
  'worklet';
  return Math.min(1, Math.max(0, (offsetY - start) / span));
}

/**
 * Profundidade: a folha e as placas têm relevo (muda a regra antiga do guia, "só tom").
 * No escuro sombra não aparece; a placa ganha uma borda de luz em cima.
 */
export const depth = {
  plate: (): ViewStyle => ({
    boxShadow:
      currentScheme() === 'dark'
        ? 'inset 0px 1px 0px rgba(255, 255, 255, 0.05)'
        : '0px 1px 2px rgba(15, 50, 56, 0.06), 0px 12px 28px -14px rgba(15, 50, 56, 0.28)',
  }),
  sheet: { boxShadow: '0px -12px 40px -10px rgba(0, 0, 0, 0.45)' } as ViewStyle,
};
