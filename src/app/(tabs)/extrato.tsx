import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { IconButton } from '@/components/button';
import { DayBars } from '@/components/day-bars';
import { Chips, EmptyPlate, Segmented } from '@/components/form';
import { DemoNote, Plate, Rule, StageScreen } from '@/components/layout';
import { Money } from '@/components/money';
import { TxRow } from '@/components/tx-row';
import type { Tx } from '@/data/types';
import { dayLabel, MESES_CURTOS } from '@/lib/dates';
import { signedAmount } from '@/lib/ledger';
import { dailySpending, flowsIn, periodsFor, sortedTxs } from '@/lib/summary';
import { useGradual } from '@/lib/use-gradual';
import { useAccountsById, useStore } from '@/store/store';
import { T } from '@/theme/text';
import { gutter, themed } from '@/theme/tokens';

type Filter = 'tudo' | 'entradas' | 'saidas';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'tudo', label: 'Tudo' },
  { key: 'entradas', label: 'Entradas' },
  { key: 'saidas', label: 'Saídas' },
];

export default function Extrato() {
  const { state } = useStore();
  const accountsById = useAccountsById();
  const [filter, setFilter] = useState<Filter>('tudo');
  const periods = useMemo(() => periodsFor(new Date(), 12), []);
  const [periodKey, setPeriodKey] = useState(periods[0].key);
  const period = periods.find((p) => p.key === periodKey) ?? periods[0];

  const flows = useMemo(() => flowsIn(state, period), [state, period]);
  const bars = useMemo(() => dailySpending(state, period), [state, period]);

  const days = useMemo(() => {
    const list = sortedTxs(state, undefined, period).filter((t) => {
      if (filter === 'entradas') return t.kind === 'entrada';
      if (filter === 'saidas') return t.kind === 'saida';
      return true;
    });
    const groups: { label: string; total: number; txs: Tx[] }[] = [];
    for (const t of list) {
      const label = dayLabel(t.date);
      const last = groups[groups.length - 1];
      if (last && last.label === label) {
        last.txs.push(t);
        last.total += signedAmount(t);
      } else groups.push({ label, total: signedAmount(t), txs: [t] });
    }
    return groups;
  }, [state, filter, period]);

  // dias inteiros até completar as linhas liberadas; o resto entra rolando
  const total = days.reduce((n, d) => n + d.txs.length, 0);
  const { count, more } = useGradual(total, `${periodKey}:${filter}`);
  const shownDays: typeof days = [];
  for (let n = 0, i = 0; i < days.length && n < count; i++) {
    shownDays.push(days[i]);
    n += days[i].txs.length;
  }

  const chipLabel = (i: number) => {
    if (i === 0) return '30 dias';
    const p = periods[i];
    const m = MESES_CURTOS[p.start.getMonth()];
    const label = `${m[0].toUpperCase()}${m.slice(1)}`;
    return p.start.getFullYear() !== new Date().getFullYear()
      ? `${label} ${String(p.start.getFullYear()).slice(2)}`
      : label;
  };

  const barLabels: [string, string] | null =
    period.key === '30d' ? ['30 dias atrás', 'hoje'] : [`1 ${MESES_CURTOS[period.start.getMonth()]}`, 'fim do mês'];

  const stage = (
    <View style={styles.stage}>
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <T variant="stageTitle" tone="onDeep" accessibilityRole="header">
            Extrato
          </T>
          <T variant="callout" tone="onDeep2" style={{ marginTop: 2 }}>
            {`${period.label}, todas as contas`}
          </T>
        </View>
        <IconButton
          icon="plus"
          variant="glass"
          label="Registrar movimento"
          onPress={() => router.push(state.accounts.length ? '/movimento/novo' : '/nova-conta')}
        />
      </View>
      <View style={{ paddingLeft: gutter, marginTop: 18 }}>
        <Chips
          scroll
          onDeep
          options={periods.map((p, i) => ({ value: p.key, label: chipLabel(i) }))}
          value={periodKey}
          onChange={setPeriodKey}
        />
      </View>
      <View style={[styles.pad, styles.totals]}>
        <View style={{ flex: 1 }}>
          <T variant="caption" tone="onDeep2">
            Entrou
          </T>
          <Money value={flows.entradas} variant="title3" tone="positiveOnDeep" />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="caption" tone="onDeep2">
            Saiu
          </T>
          <Money value={-flows.gastos} variant="title3" tone="onDeep" />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="caption" tone="onDeep2">
            Guardou
          </T>
          <Money value={flows.aportes + flows.guardado} variant="title3" tone="puffer" />
        </View>
      </View>
      <View style={[styles.pad, { marginTop: 18 }]}>
        <DayBars bars={bars} height={64} labels={barLabels} onDeep />
      </View>
    </View>
  );

  return (
    <StageScreen stage={stage} compactTitle="Extrato" onNearEnd={more}>
      <View style={styles.pad}>
        <Segmented options={FILTERS.map((f) => ({ value: f.key, label: f.label }))} value={filter} onChange={setFilter} />
      </View>

      {shownDays.map((d) => (
        <View key={d.label} style={styles.day}>
          <View style={styles.dayHead}>
            <T variant="captionStrong" tone="ink2" accessibilityRole="header">
              {d.label}
            </T>
            <Money value={d.total} variant="caption" tone="ink3" sign="always" />
          </View>
          <Plate style={{ paddingHorizontal: 14 }}>
            {d.txs.map((tx, i) => (
              <View key={tx.id}>
                {i > 0 && <Rule inset={50} />}
                <TxRow
                  tx={tx}
                  accounts={accountsById}
                  onPress={() => router.push({ pathname: '/movimento/[id]', params: { id: tx.id } })}
                />
              </View>
            ))}
          </Plate>
        </View>
      ))}
      {days.length === 0 && (
        <View style={[styles.pad, { marginTop: 28 }]}>
          <EmptyPlate
            text={
              state.txs.length === 0
                ? 'Nenhum movimento registrado ainda. Toque no + para registrar uma entrada, um gasto ou uma transferência.'
                : 'Nada neste período.'
            }
          />
        </View>
      )}
      {state.demo && <DemoNote />}
    </StageScreen>
  );
}

const styles = themed(() => ({
  pad: { paddingHorizontal: gutter },
  stage: { paddingBottom: 26 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, paddingLeft: gutter, paddingRight: gutter - 4 },
  totals: { flexDirection: 'row', gap: 12, marginTop: 22 },
  day: { marginTop: 22, paddingHorizontal: gutter },
  dayHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
}));
