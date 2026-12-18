import { useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/** Linhas desenhadas de cara; mais que uma tela cheia em qualquer aparelho. */
const FIRST = 60;
const STEP = 60;

/**
 * Lista longa desenhada aos poucos: as primeiras linhas na hora e as outras em
 * lotes, quando a rolagem chega perto do fim. Abrir uma conta com um ano de
 * movimentos não desenha mil linhas de uma vez. `resetKey` volta ao começo
 * (outro período, outro filtro).
 */
export function useGradual(total: number, resetKey: string) {
  const [shown, setShown] = useState({ key: resetKey, count: FIRST });
  const count = shown.key === resetKey ? shown.count : FIRST;
  // chamar várias vezes antes de desenhar pede o mesmo lote: não pula linhas
  const more = () => {
    if (count < total) setShown({ key: resetKey, count: count + STEP });
  };
  return { count: Math.min(count, total), more };
}

/** A rolagem está a menos de três telas do fim do conteúdo. */
export function nearEnd({ nativeEvent: e }: NativeSyntheticEvent<NativeScrollEvent>) {
  return e.contentOffset.y + e.layoutMeasurement.height * 3 >= e.contentSize.height;
}
