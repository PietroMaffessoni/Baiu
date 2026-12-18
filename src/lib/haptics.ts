import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/**
 * Toques do aparelho. Na web não existem; no celular, uma falha (aparelho sem
 * motor de vibração, modo de economia) nunca interrompe o que a pessoa fez.
 */
const native = Platform.OS !== 'web';

/** Escolha, tecla ou passo de um controle. */
export function tick() {
  if (native) Haptics.selectionAsync().catch(() => {});
}

/** Algo salvo ou concluído. */
export function success() {
  if (native) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** Um impacto físico: o Baiu estufando, murchando ou enchendo. */
export function impact(style: 'light' | 'medium' | 'heavy') {
  if (!native) return;
  const s = { light: Haptics.ImpactFeedbackStyle.Light, medium: Haptics.ImpactFeedbackStyle.Medium, heavy: Haptics.ImpactFeedbackStyle.Heavy }[style];
  Haptics.impactAsync(s).catch(() => {});
}
