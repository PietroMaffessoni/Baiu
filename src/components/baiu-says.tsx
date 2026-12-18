import { Pressable, View } from 'react-native';

import type { BillSuggestion } from '@/data/types';
import type { Alert } from '@/lib/assistant/insights';
import { maskValues } from '@/lib/assistant/text';
import { depth } from '@/theme/motion';
import { T } from '@/theme/text';
import { color, gutter, radius, themed } from '@/theme/tokens';

/**
 * A fala do Baiu no Início, logo abaixo dele: o que ele notou nos gastos ou,
 * para quem acabou de chegar, a apresentação. Um aviso por vez: dispensar
 * mostra o próximo. A conversa saiu do app; a tela
 * /baiu continua no código para voltar depois.
 */
export function BaiuSays({
  alerts,
  greeted,
  firstName,
  hide,
  onGreeted,
  onBill,
  onDismiss,
  inSheet,
}: {
  /** No topo da folha da Palco: sem o rabicho (o Baiu está no palco, acima) e com relevo. */
  inSheet?: boolean;
  alerts: Alert[];
  greeted: boolean;
  firstName?: string;
  hide: boolean;
  onGreeted: () => void;
  /** Conta que se repete: abre o lembrete já preenchido. */
  onBill: (bill: BillSuggestion, alertId: string) => void;
  onDismiss: (ids: string[]) => void;
}) {
  const top = alerts[0];
  if (!top && greeted) return null;

  return (
    <View style={[styles.wrap, inSheet && { marginTop: 0 }]}>
      {inSheet ? null : <View style={styles.tail} />}
      <View style={[styles.bubble, inSheet && [{ borderWidth: 0 }, depth.plate()]]}>
        {top ? (
          <>
            <T variant="captionStrong" tone="action">
              {alerts.length > 1 ? `O Baiu notou ${alerts.length} coisas` : 'O Baiu notou'}
            </T>
            <T variant="callout" style={{ marginTop: 4 }}>
              {hide ? maskValues(top.text) : top.text}
            </T>
          </>
        ) : (
          <>
            <T variant="captionStrong" tone="action">
              {`Oi${firstName ? `, ${firstName}` : ''}! Eu sou o Baiu.`}
            </T>
            <T variant="callout" style={{ marginTop: 4 }}>
              Fico de olho nos seus gastos e aviso quando algo foge do normal.
            </T>
          </>
        )}
        <View style={styles.actions}>
          {top?.bill ? (
            <Pressable
              onPress={() => onBill(top.bill!, top.id)}
              accessibilityRole="button"
              accessibilityLabel="Criar lembrete"
              hitSlop={8}
              style={styles.action}>
              <T variant="calloutStrong" tone="action">
                Criar lembrete
              </T>
            </Pressable>
          ) : null}
          <Pressable
            onPress={top ? () => onDismiss([top.id]) : onGreeted}
            accessibilityRole="button"
            accessibilityLabel={top ? 'Dispensar' : 'Entendi'}
            hitSlop={8}
            style={styles.action}>
            <T variant={top?.bill ? 'callout' : 'calloutStrong'} tone={top?.bill ? 'ink3' : 'action'}>
              {top ? 'Dispensar' : 'Entendi'}
            </T>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = themed(() => ({
  wrap: { marginHorizontal: gutter, marginTop: 18, alignItems: 'center' },
  tail: {
    width: 14,
    height: 14,
    marginBottom: -8,
    transform: [{ rotate: '45deg' }],
    backgroundColor: color.surface,
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: color.line,
    zIndex: 1,
  },
  bubble: {
    alignSelf: 'stretch',
    padding: 14,
    borderRadius: radius.plate,
    borderCurve: 'continuous',
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 10 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32 },
}));
