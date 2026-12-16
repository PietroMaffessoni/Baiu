import { StyleSheet, Text, View } from 'react-native';

import { BANKS, bankById } from '@/data/banks';
import { color, font } from '@/theme/tokens';

/** Avatares do guia: só as cores da paleta, nunca a marca do banco. */
const TONES = [
  { bg: color.ink, fg: color.onDeep },
  { bg: color.puffer, fg: color.ink },
  { bg: color.ink2, fg: color.onDeep },
  { bg: color.line, fg: color.ink },
] as const;

/** Monograma da instituição num círculo, com a cor escolhida pela posição do banco na lista. */
export function BankMark({ bankId, size = 40 }: { bankId: string; size?: number }) {
  const bank = bankById(bankId);
  const i = BANKS.findIndex((b) => b.id === bank.id);
  const tone = bank.id === 'outro' ? TONES[3] : TONES[Math.max(0, i) % 3];
  return (
    <View
      style={[styles.tile, { width: size, height: size, borderRadius: size / 2, backgroundColor: tone.bg }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      <Text
        allowFontScaling={false}
        style={{ fontFamily: font.display, color: tone.fg, fontSize: size * 0.36, lineHeight: size * 0.5 }}>
        {bank.mono}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
