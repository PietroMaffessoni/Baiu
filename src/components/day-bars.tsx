import { View } from 'react-native';

import type { DayBar } from '@/lib/summary';
import { T } from '@/theme/text';
import { color, themed } from '@/theme/tokens';

/**
 * O período como textura: uma barra fina por dia, altura = gasto do dia.
 * Hoje fica em petróleo cheio; um ponto verde marca os dias em que entrou dinheiro.
 */
export function DayBars({
  bars,
  height = 56,
  labels = ['30 dias atrás', 'hoje'],
  onDeep,
}: {
  bars: DayBar[];
  height?: number;
  labels?: [string, string] | null;
  /** Sobre o palco: barras em branco translúcido, hoje em amarelo. */
  onDeep?: boolean;
}) {
  const max = Math.max(1, ...bars.map((b) => b.spent));
  const total = bars.reduce((n, b) => n + b.spent, 0);
  return (
    <View accessible accessibilityLabel={`Gastos por dia no período. Total de ${Math.round(total)} reais.`}>
      <View style={[styles.row, { height }]}>
        {bars.map((b) => {
          const h = b.spent > 0 ? Math.max(3, Math.sqrt(b.spent / max) * height) : 1;
          return (
            <View key={b.key} style={styles.col}>
              <View
                style={[
                  styles.bar,
                  {
                    height: h,
                    backgroundColor: onDeep
                      ? b.isToday
                        ? color.puffer
                        : b.spent > 0
                          ? 'rgba(255, 255, 255, 0.28)'
                          : 'rgba(255, 255, 255, 0.14)'
                      : b.isToday
                        ? color.ink
                        : b.spent > 0
                          ? color.ink2
                          : color.lineStrong,
                    opacity: onDeep || b.isToday ? 1 : b.spent > 0 ? 0.55 : 1,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={[styles.base, onDeep && { backgroundColor: 'rgba(255, 255, 255, 0.14)' }]} />
      <View style={styles.dots}>
        {bars.map((b) => (
          <View key={b.key} style={styles.col}>
            {b.earned ? <View style={[styles.dot, onDeep && { backgroundColor: color.positiveOnDeep }]} /> : null}
          </View>
        ))}
      </View>
      {labels && (
        <View style={styles.labels}>
          <T variant="micro" tone={onDeep ? 'onDeep2' : 'ink3'}>
            {labels[0]}
          </T>
          <T variant="micro" tone={onDeep ? 'onDeep2' : 'ink3'}>
            {labels[1]}
          </T>
        </View>
      )}
    </View>
  );
}

const styles = themed(() => ({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  col: { flex: 1, alignItems: 'center' },
  bar: { width: '100%', maxWidth: 6, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  base: { height: 1, backgroundColor: color.lineStrong, marginTop: 1 },
  dots: { flexDirection: 'row', gap: 3, height: 9, alignItems: 'center' },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: color.positive },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
}));
