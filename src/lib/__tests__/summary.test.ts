import { createDemo, createEmpty } from '@/data/demo';
import type { State, Tx } from '@/data/types';
import { groupKey } from '../assistant/insights';
import { newerFirst } from '../dates';
import { isNeutral } from '../ledger';
import { flowsIn, latestTxs, monthlyAportes, monthPeriod, periodsFor, sortedTxs } from '../summary';

/**
 * As versões rápidas (uma passada, sem ordenar tudo) têm de dar exatamente o
 * mesmo resultado das diretas, que ficam aqui como referência.
 */
const NOW = new Date(2026, 11, 18, 15);

let seed = 11;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];

function bigState(n: number): State {
  const s = createEmpty();
  const at = NOW.toISOString();
  s.accounts = [
    { id: 'c', bankId: 'nubank', kind: 'corrente', balance: 1000, createdAt: at },
    { id: 'k', bankId: 'nubank', kind: 'cartao', balance: 300, createdAt: at },
    { id: 'r', bankId: 'itau', kind: 'reserva', balance: 5000, createdAt: at },
    { id: 'i', bankId: 'xp', kind: 'investimento', balance: 0, createdAt: at },
  ];
  const txs: Tx[] = [];
  for (let i = 0; i < n; i++) {
    // datas repetidas de propósito, para testar o desempate
    const date = new Date(NOW.getTime() - Math.floor(rnd() * 400) * 86_400_000 - Math.floor(rnd() * 3) * 3_600_000).toISOString();
    const kind = pick(['saida', 'saida', 'saida', 'entrada', 'transferencia'] as const);
    const from = kind === 'transferencia' ? pick(['c', 'r', 'i']) : pick(['c', 'k']);
    txs.push({
      id: `t${i}`,
      kind,
      accountId: from,
      toAccountId: kind === 'transferencia' ? pick(['c', 'r', 'i'].filter((x) => x !== from)) : undefined,
      amount: Math.round(rnd() * 50000) / 100 + 0.01,
      description: pick(['Mercado Bom Preço', 'IFOOD *Açaí', 'Conta de luz Enel', 'Uber', 'Salário', 'Pix João']),
      category: kind === 'transferencia' ? 'transferencia' : pick(['mercado', 'alimentacao', 'contas', 'transferencia', 'salario'] as const),
      date,
      createdAt: new Date(NOW.getTime() - Math.floor(rnd() * 5) * 1000).toISOString(),
    });
  }
  return { ...s, onboarded: true, txs };
}

const referenceSorted = (s: State, accountId?: string) =>
  s.txs
    .filter((t) => !accountId || t.accountId === accountId || t.toAccountId === accountId)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

describe('resumos rápidos', () => {
  const s = bigState(3000);

  it('a ordem simples de datas ISO é a mesma do localeCompare', () => {
    const dates = s.txs.map((t) => t.date);
    expect([...dates].sort(newerFirst)).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
  });

  it('sortedTxs com período é a lista inteira ordenada e filtrada', () => {
    for (const p of periodsFor(NOW, 12)) {
      const ref = referenceSorted(s).filter((t) => new Date(t.date) >= p.start && new Date(t.date) < p.end);
      expect(sortedTxs(s, undefined, p).map((t) => t.id)).toEqual(ref.map((t) => t.id));
    }
    expect(sortedTxs(s, 'r').map((t) => t.id)).toEqual(referenceSorted(s, 'r').map((t) => t.id));
  });

  it('latestTxs dá os primeiros da lista ordenada, com os mesmos desempates', () => {
    for (const n of [0, 1, 3, 4, 50]) {
      expect(latestTxs(s, n).map((t) => t.id)).toEqual(referenceSorted(s).slice(0, n).map((t) => t.id));
      expect(latestTxs(s, n, 'k').map((t) => t.id)).toEqual(referenceSorted(s, 'k').slice(0, n).map((t) => t.id));
    }
    const demo = createDemo(NOW);
    expect(latestTxs(demo, 4)).toEqual(referenceSorted(demo).slice(0, 4));
  });

  it('monthlyAportes numa passada só bate com o fluxo de cada mês', () => {
    for (const months of [1, 3, 12]) {
      const ref = Array.from({ length: months }, (_, i) => {
        const p = monthPeriod(i - (months - 1), NOW);
        return { period: p, value: flowsIn(s, p).aportes };
      });
      expect(monthlyAportes(s, NOW, months)).toEqual(ref);
    }
  });

  it('flowsIn ignora datas inválidas como antes', () => {
    const broken = { ...s, txs: [...s.txs, { ...s.txs[0], id: 'x', date: 'não é data', kind: 'entrada' as const }] };
    const p = periodsFor(NOW, 1)[0];
    expect(flowsIn(broken, p)).toEqual(flowsIn(s, p));
    expect(isNeutral(s.txs[0])).toBe(s.txs[0].kind !== 'transferencia' && s.txs[0].category === 'transferencia');
  });
});

describe('avisos', () => {
  it('a chave guardada é a mesma de calcular de novo', () => {
    const a = groupKey('Conta de luz Enel', 'contas');
    expect(groupKey('Conta de luz Enel', 'contas')).toBe(a);
    expect(a?.key).toBe('f:luz');
    expect(groupKey('Mercado Bom Preço', 'mercado')?.key).toBe('mercado:mercado');
    expect(groupKey('Mercado Bom Preço', 'compras')?.key).toBe('compras:mercado');
    expect(groupKey('123', 'outros')).toBeNull();
  });

});
