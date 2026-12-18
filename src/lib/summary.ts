import type { Account, State, Tx } from '@/data/types';
import { addDays, daysBetween, MESES, newerFirst, startOfDay } from './dates';
import { accountTotal, isAporte, isGuardado, isNeutral, round2 } from './ledger';

export type Period = { key: string; label: string; start: Date; end: Date };

/** Últimos 30 dias, incluindo hoje. */
export function last30(now = new Date()): Period {
  const start = addDays(startOfDay(now), -29);
  const end = addDays(startOfDay(now), 1);
  return { key: '30d', label: 'Últimos 30 dias', start, end };
}

/** Mês do calendário. offset 0 = mês atual, -1 = anterior. */
export function monthPeriod(offset: number, now = new Date()): Period {
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
  const label = `${MESES[start.getMonth()][0].toUpperCase()}${MESES[start.getMonth()].slice(1)} ${start.getFullYear()}`;
  return { key: `m${start.getFullYear()}-${start.getMonth()}`, label, start, end };
}

export function periodsFor(now = new Date(), months = 12): Period[] {
  return [last30(now), ...Array.from({ length: months }, (_, i) => monthPeriod(-i, now))];
}

/** Instante do movimento em milissegundos (NaN se a data for inválida, e aí não entra em período nenhum). */
const timeOf = (t: Tx) => Date.parse(t.date);

/** Entradas, gastos, aportes e reserva dentro de um período. */
export function flowsIn(state: State, period: { start: Date; end: Date }) {
  const byId = new Map(state.accounts.map((a) => [a.id, a]));
  const start = period.start.getTime();
  const end = period.end.getTime();
  let entradas = 0;
  let gastos = 0;
  let aportes = 0;
  let guardado = 0;
  for (const t of state.txs) {
    const at = timeOf(t);
    if (!(at >= start && at < end) || isNeutral(t)) continue;
    if (t.kind === 'entrada') entradas += t.amount;
    else if (t.kind === 'saida') gastos += t.amount;
    else if (isAporte(t, byId)) aportes += t.amount;
    else if (isGuardado(t, byId)) guardado += t.amount;
  }
  return { entradas: round2(entradas), gastos: round2(gastos), aportes: round2(aportes), guardado: round2(guardado) };
}

function balances(state: State) {
  const sum = (kind: Account['kind']) =>
    round2(state.accounts.filter((a) => a.kind === kind).reduce((n, a) => n + accountTotal(a, state.holdings), 0));
  const corrente = sum('corrente');
  const reserva = sum('reserva');
  const investido = sum('investimento');
  const fatura = round2(
    state.accounts.filter((a) => a.kind === 'cartao').reduce((n, a) => n + Math.max(0, a.balance), 0),
  );
  return {
    corrente,
    reserva,
    investido,
    fatura,
    /** Dinheiro disponível nas contas (corrente + reserva). */
    saldo: round2(corrente + reserva),
    patrimonio: round2(corrente + reserva + investido - fatura),
  };
}

/** Saldos atuais e fluxos dos últimos 30 dias. */
export function summarize(state: State, now = new Date()) {
  return { ...balances(state), ...flowsIn(state, last30(now)) };
}

export type DayBar = { key: string; spent: number; earned: boolean; isToday: boolean };

/** Gasto por dia no período, do mais antigo para o mais recente. */
export function dailySpending(state: State, period: { start: Date; end: Date }, now = new Date(), accountId?: string) {
  const days = Math.max(1, daysBetween(period.start, addDays(period.end, -1)) + 1);
  const bars: DayBar[] = Array.from({ length: days }, (_, i) => {
    const d = addDays(period.start, i);
    return { key: d.toDateString(), spent: 0, earned: false, isToday: daysBetween(d, now) === 0 };
  });
  const start = period.start.getTime();
  const end = period.end.getTime();
  for (const t of state.txs) {
    if (accountId && t.accountId !== accountId && t.toAccountId !== accountId) continue;
    const at = timeOf(t);
    if (!(at >= start && at < end) || isNeutral(t)) continue;
    const i = daysBetween(period.start, new Date(at));
    const bar = bars[i];
    if (!bar) continue;
    if (t.kind === 'entrada') bar.earned = true;
    else if (t.kind === 'saida') bar.spent += t.amount;
  }
  return bars;
}

/** Mais recente primeiro; no mesmo instante, o registrado por último. */
const newestFirst = (a: Tx, b: Tx) => newerFirst(a.date, b.date) || newerFirst(a.createdAt, b.createdAt);

export function sortedTxs(state: State, accountId?: string, period?: { start: Date; end: Date }) {
  const start = period?.start.getTime() ?? 0;
  const end = period?.end.getTime() ?? 0;
  // filtrar antes de ordenar: a ordenação é estável, então o resultado é o mesmo
  return state.txs
    .filter((t) => {
      if (accountId && t.accountId !== accountId && t.toAccountId !== accountId) return false;
      if (!period) return true;
      // escrito como antes no Extrato: data inválida não é cortada pelo período
      const at = timeOf(t);
      return !(at < start || at >= end);
    })
    .sort(newestFirst);
}

/**
 * Os `n` movimentos mais recentes, na mesma ordem de `sortedTxs`, sem ordenar
 * a lista inteira: o Início e as contas mostram só os primeiros.
 */
export function latestTxs(state: State, n: number, accountId?: string) {
  const top: Tx[] = [];
  if (n <= 0) return top;
  for (const t of state.txs) {
    if (accountId && t.accountId !== accountId && t.toAccountId !== accountId) continue;
    if (top.length === n && newestFirst(top[n - 1], t) <= 0) continue;
    // entra depois dos que vêm antes ou empatam com ele, como na ordenação estável
    let i = top.length;
    while (i > 0 && newestFirst(top[i - 1], t) > 0) i--;
    top.splice(i, 0, t);
    if (top.length > n) top.pop();
  }
  return top;
}

/** Aportes por mês, do mais antigo ao mês atual. Uma passada só pelos movimentos. */
export function monthlyAportes(state: State, now = new Date(), months = 12) {
  const periods = Array.from({ length: months }, (_, i) => monthPeriod(i - (months - 1), now));
  const sums = periods.map(() => 0);
  if (months > 0) {
    const byId = new Map(state.accounts.map((a) => [a.id, a]));
    const first = periods[0].start;
    const base = first.getFullYear() * 12 + first.getMonth();
    for (const t of state.txs) {
      // só transferências podem ser aporte (as mesmas regras de flowsIn)
      if (t.kind !== 'transferencia' || !isAporte(t, byId)) continue;
      const at = timeOf(t);
      if (Number.isNaN(at)) continue;
      const d = new Date(at);
      const i = d.getFullYear() * 12 + d.getMonth() - base;
      if (i >= 0 && i < months) sums[i] += t.amount;
    }
  }
  return periods.map((p, i) => ({ period: p, value: round2(sums[i]) }));
}
