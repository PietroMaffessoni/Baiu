import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Baiu } from '@/components/baiu/baiu';
import { Icon } from '@/components/icon';
import { Rule } from '@/components/layout';
import { MOODS } from '@/lib/folego';
import { useFolego, useStore } from '@/store/store';
import { T } from '@/theme/text';
import { color, gutter } from '@/theme/tokens';

/** Barra em dez segmentos, como no guia: cada segmento vale um décimo do pilar. */
function Segments({ points, max }: { points: number; max: number }) {
  const on = Math.round((points / max) * 10);
  return (
    <View style={styles.segments} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: 10 }, (_, i) => (
        <View key={i} style={[styles.segment, i < on && styles.segmentOn]} />
      ))}
    </View>
  );
}

export default function FolegoSheet() {
  const folego = useFolego();
  const { state } = useStore();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View style={styles.top}>
        <Baiu score={folego.score} width={220} showScore />
        <T variant="title2" align="center" style={{ marginTop: 4 }}>
          {folego.mood.line}
        </T>
        <T variant="callout" tone="ink2" align="center" tabular style={{ marginTop: 2 }}>
          Fôlego {folego.score} de 100
        </T>

        {/* escala: os quatro estados do Baiu */}
        <View style={styles.scale}>
          {MOODS.map((m, i) => {
            const end = MOODS[i + 1]?.from ?? 100;
            const fill = Math.min(1, Math.max(0, (folego.score - m.from) / (end - m.from)));
            const active = folego.mood.mood === m.mood;
            return (
              <View key={m.mood} style={{ flex: 1 }}>
                <View style={styles.track}>
                  <View style={[styles.trackFill, { width: `${fill * 100}%` }]} />
                </View>
                <View style={styles.stateCell}>
                  <Baiu score={m.from + 12} mood={m.mood} width={54} still />
                  <T variant={active ? 'captionStrong' : 'caption'} tone={active ? 'ink' : 'ink2'} align="center">
                    {m.label}
                  </T>
                  <T variant="micro" tone="ink2" align="center" tabular>
                    {m.from}
                  </T>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.sheet}>
        <T variant="title2" style={{ marginBottom: 4 }} accessibilityRole="header">
          Quatro pilares, 25 pontos cada
        </T>
        <T variant="callout" tone="ink2" style={{ marginBottom: 6 }}>
          O tamanho do Baiu lê só este número. Nada aqui é sorte: cada pilar tem uma regra.
        </T>
        {folego.pillars.map((p) => (
          <View key={p.key}>
            <Rule />
            <View
              style={styles.pillar}
              accessible
              accessibilityLabel={`${p.title}: ${Math.round(p.points)} de 25. ${p.detail}`}>
              <View style={styles.pillarHead}>
                <T variant="bodyStrong" style={{ flex: 1 }}>
                  {p.title}
                </T>
                <T variant="title3" tabular>
                  {Math.round(p.points)}
                  <T variant="caption" tone="ink2">
                    {' '}
                    de 25
                  </T>
                </T>
              </View>
              <Segments points={p.points} max={p.max} />
              <T variant="caption" tone="ink2">
                {p.detail}
              </T>
              <T variant="caption" tone="ink3">
                {p.rule}
              </T>
            </View>
          </View>
        ))}

        <View style={styles.habit}>
          <View style={styles.habitGlyph}>
            <Icon name="bolt" size={16} tint={color.onAction} weight="semibold" />
          </View>
          <View style={{ flex: 1 }}>
            <T variant="captionStrong" tone="action">
              Próximo passo
            </T>
            <T variant="callout">
              {state.settings.hideValues ? folego.habit.text.replace(/R\$\s?[\d.,]+/g, 'um valor') : folego.habit.text}
            </T>
          </View>
        </View>

        <T variant="caption" tone="ink3" style={{ marginTop: 18 }}>
          O fôlego é recalculado sempre que algo muda e usa os últimos 30 dias de movimentos. As sugestões são
          educativas e gerais: não são recomendação de investimento nem consultoria financeira.
        </T>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  top: { alignItems: 'center', paddingHorizontal: gutter, paddingTop: 28, paddingBottom: 24 },
  scale: { flexDirection: 'row', gap: 4, marginTop: 22, alignSelf: 'stretch' },
  track: { height: 6, borderRadius: 3, backgroundColor: color.line, overflow: 'hidden' },
  trackFill: { height: 6, backgroundColor: color.ink },
  stateCell: { alignItems: 'center', marginTop: 10, gap: 2 },
  sheet: { backgroundColor: color.surface, paddingHorizontal: gutter, paddingTop: 22, paddingBottom: 8, flexGrow: 1 },
  pillar: { paddingVertical: 14, gap: 6 },
  pillarHead: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 8, borderRadius: 2, backgroundColor: color.line },
  segmentOn: { backgroundColor: color.ink },
  habit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: color.bg,
  },
  habitGlyph: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: color.action,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
