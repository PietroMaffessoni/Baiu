import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { Appearance, AppState } from 'react-native';

import { applyScheme, color, currentScheme, systemScheme, type Scheme } from './tokens';

/** Fundo da janela nativa no modo em uso: aparece por trás das telas e nas transições. */
function paintWindow() {
  SystemUI.setBackgroundColorAsync(color.bg).catch(() => {});
}

/**
 * Segue o modo claro ou escuro do aparelho. As cores já nascem no modo certo; quando
 * o aparelho troca de modo com o app aberto, muda as cores e devolve o modo novo, que
 * a raiz usa como `key` para remontar as telas com elas. A navegação continua onde
 * estava.
 *
 * Só troca com o app ativo: ao ir para o fundo, o iPhone tira fotos da tela nos dois
 * modos e avisa mudanças que não aconteceram.
 */
export function useAppScheme(): Scheme {
  const [scheme, setScheme] = useState(currentScheme);

  useEffect(() => {
    paintWindow();
    const sync = () => {
      if (AppState.currentState !== 'active') return;
      const next = systemScheme();
      if (next === currentScheme()) return;
      applyScheme(next);
      paintWindow();
      setScheme(next);
    };
    const appearance = Appearance.addChangeListener(sync);
    const app = AppState.addEventListener('change', sync);
    return () => {
      appearance.remove();
      app.remove();
    };
  }, []);

  return scheme;
}
