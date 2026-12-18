import { createDemo, createEmpty } from '@/data/demo';
import type { Account, Bill, State, Tx } from '@/data/types';
import { reducer } from '@/store/reducer';
import { buildAlerts, expenseGroups, groupKey, recurring } from '../assistant/insights';
import { digestBody, nextSlot } from '../assistant/digest';
import { migrate } from '../migrate';
import { maskValues } from '../money';

const NOW = new Date(2026, 9, 15, 12); // 15 de outubro de 2026
const on = (monthsAgo: number, day: number, hour = 12) =>
  new Date(NOW.getFullYear(), NOW.getMonth() - monthsAgo, day, hour).toISOString();

let n = 0;
const tx = (date: string, description: string, amount: number, p: Partial<Tx> = {}): Tx => ({
  id: `t${++n}`,
  kind: 'saida',
  accountId: 'c',
  amount,
  description,
  category: 'alimentacao',
  method: 'pix',
  date,
  createdAt: date,
  ...p,
});

const acc = (id: string, kind: Account['kind'], balance: number, extra: Partial<Account> = {}): Account => ({
  id,
  bankId: 'nubank',
  kind,
  balance,
  createdAt: on(6, 1),
  ...extra,
});

function base(txs: Tx[], bills: Bill[] = []): State {
  return {
    ...createEmpty(NOW),
    onboarded: true,
    accounts: [
      acc('c', 'corrente', 3000, { nickname: 'Conta da Ana' }),
      acc('r', 'reserva', 5000),
      acc('k', 'cartao', 800, { limit: 4000, dueDay: 20 }),
    ],
    txs,
    bills,
  };
}

const utilities = () =>
  [3, 2, 1].flatMap((m) => [
    tx(on(m, 6), 'Conta de luz Enel', [115, 120, 118][3 - m], { category: 'contas', method: 'boleto' }),
    tx(on(m, 9), 'Comgás', 90, { category: 'contas', method: 'boleto' }),
    tx(on(m, 3), 'Netflix', 39.9, { category: 'assinaturas', method: 'cartao' }),
    tx(on(m, 4), 'Salário', 5000, { kind: 'entrada', category: 'salario', method: 'ted' }),
  ]);

describe('agrupamento dos gastos', () => {
  it('reconhece contas de consumo pelo nome da empresa', () => {
    expect(groupKey('Conta de luz Enel', 'contas')?.key).toBe('f:luz');
    expect(groupKey('CEMIG 10/2026', 'contas')?.key).toBe('f:luz');
    expect(groupKey('Sabesp', 'contas')?.key).toBe('f:agua');
    expect(groupKey('Ultragaz botijão', 'casa')?.key).toBe('f:gas');
    expect(groupKey('Internet Vivo', 'contas')?.key).toBe('f:internet');
  });

  it('não confunde gasolina com gás', () => {
    expect(groupKey('Posto gasolina', 'transporte')?.key).toBe('transporte:posto');
  });

  it('junta "Açaí do Zé" e "Açaí Concept" num grupo genérico', () => {
    const groups = expenseGroups(base([tx(on(0, 2), 'Açaí do Zé', 20), tx(on(0, 5), 'Açaí Concept', 25)]), NOW);
    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({ label: 'Açaí', generic: true });
  });

  it('mantém o nome quando é sempre o mesmo', () => {
    const groups = expenseGroups(base([tx(on(0, 2), 'iFood', 20), tx(on(0, 5), 'iFood', 25)]), NOW);
    expect(groups[0]).toMatchObject({ label: 'iFood', generic: false });
  });

  it('ignora entradas e transferências', () => {
    const groups = expenseGroups(
      base([
        tx(on(0, 2), 'Pix de Ana Souza', 100, { kind: 'entrada', category: 'reembolso' }),
        tx(on(0, 3), 'Para a reserva', 300, { kind: 'transferencia', category: 'transferencia', toAccountId: 'r' }),
      ]),
      NOW,
    );
    expect(groups).toHaveLength(0);
  });
});

describe('contas que se repetem', () => {
  it('reconhece luz, gás e assinatura a partir de dois meses', () => {
    const rec = recurring(base(utilities()), NOW);
    const keys = rec.map((r) => `${r.key}:${r.kind}`);
    expect(keys).toEqual(expect.arrayContaining(['f:luz:conta', 'f:gas:conta', 'assinaturas:netflix:assinatura']));
    expect(rec.find((r) => r.key === 'f:luz')).toMatchObject({ label: 'Conta de luz', day: 6, seen: 3 });
  });

  it('mercado e delivery uma vez por mês não viram assinatura', () => {
    const txs = [3, 2, 1, 0].flatMap((m) => [
      tx(on(m, 8), 'Mercado Extra', 400 + m, { category: 'mercado' }),
      tx(on(m, 9), 'iFood', 52.4),
      tx(on(m, 5), 'Escola Aurora', 980, { category: 'educacao' }),
    ]);
    const rec = recurring(base(txs), NOW);
    expect(rec.map((r) => `${r.label}:${r.kind}`)).toEqual(['Escola Aurora:fixo']);
  });

  it('gasto do dia a dia não vira conta fixa', () => {
    const txs = [3, 2, 1, 0].flatMap((m) => [
      tx(on(m, 2), 'iFood', 30),
      tx(on(m, 9), 'iFood', 55),
      tx(on(m, 12), 'iFood', 18),
    ]);
    expect(recurring(base(txs), NOW)).toHaveLength(0);
  });

  it('sabe quando já existe um vencimento cadastrado', () => {
    const bill: Bill = {
      id: 'b1',
      title: 'Luz',
      amount: 120,
      dueDate: on(-1, 6),
      category: 'contas',
      repeatMonthly: true,
      paid: false,
      createdAt: on(1, 1),
    };
    const rec = recurring(base(utilities(), [bill]), NOW);
    expect(rec.find((r) => r.key === 'f:luz')?.hasBill).toBe(true);
    expect(rec.find((r) => r.key === 'f:gas')?.hasBill).toBe(false);
  });
});

describe('avisos', () => {
  it('"você gastou R$ 50 a mais com açaí do que no mês passado"', () => {
    const s = base([
      tx(on(1, 1), 'Padaria', 10),
      tx(on(1, 3), 'Açaí do Zé', 30),
      tx(on(1, 20), 'Açaí Concept', 25),
      tx(on(0, 2), 'Açaí do Zé', 35),
      tx(on(0, 6), 'Açaí do Zé', 40),
      tx(on(0, 11), 'Açaí Concept', 30),
    ]);
    const a = buildAlerts(s, NOW).find((x) => x.kind === 'item');
    expect(a?.text).toBe(
      'Este mês você já gastou R$ 50,00 a mais com açaí do que no mês passado inteiro: R$ 105,00 até agora, contra R$ 55,00.',
    );
    expect(a?.push).not.toMatch(/R\$/);
  });

  it('quem começou a registrar no meio do mês passado não recebe comparação injusta', () => {
    const s = base([tx(on(1, 25), 'Açaí', 15), tx(on(0, 2), 'Açaí', 40), tx(on(0, 6), 'Açaí', 40)]);
    expect(buildAlerts(s, NOW).filter((x) => x.kind === 'item' || x.kind === 'ritmo')).toHaveLength(0);
  });

  it('diferença pequena não vira aviso', () => {
    const s = base([tx(on(1, 3), 'Açaí', 50), tx(on(0, 2), 'Açaí', 30), tx(on(0, 6), 'Açaí', 30)]);
    expect(buildAlerts(s, NOW).filter((x) => x.kind === 'item')).toHaveLength(0);
  });

  it('conta de luz acima da média dos meses anteriores', () => {
    const s = base([...utilities(), tx(on(0, 6), 'Conta de luz Enel', 160, { category: 'contas' })]);
    const a = buildAlerts(s, NOW).find((x) => x.id.startsWith('conta:f:luz'));
    expect(a?.text).toContain('Conta de luz deste mês veio R$ 42,33 acima da média');
    expect(a?.push).toBe('Conta de luz deste mês veio acima da média.');
  });

  it('assinatura que ficou mais cara', () => {
    const s = base([...utilities(), tx(on(0, 3), 'Netflix', 44.9, { category: 'assinaturas' })]);
    const a = buildAlerts(s, NOW).find((x) => x.id.startsWith('conta:assinaturas:netflix'));
    expect(a?.text).toBe('Netflix subiu de R$ 39,90 para R$ 44,90 este mês. Em um ano, são R$ 60,00 a mais.');
  });

  it('conta que se repete sem lembrete vira sugestão de vencimento', () => {
    const a = buildAlerts(base(utilities()), NOW).find((x) => x.id === 'recorrente:f:gas');
    expect(a?.bill).toEqual({ title: 'Conta de gás', amount: 90, category: 'contas', day: 9 });
  });

  it('gastos chegando perto do que entrou no mês', () => {
    const s = base([
      tx(on(0, 2), 'Salário', 3000, { kind: 'entrada', category: 'salario' }),
      tx(on(0, 5), 'Aluguel', 1800, { category: 'casa' }),
      tx(on(0, 8), 'Mercado', 1000, { category: 'mercado' }),
    ]);
    const a = buildAlerts(s, NOW).find((x) => x.kind === 'ritmo');
    expect(a?.id).toBe('ritmo:entradas:2026-10');
    expect(a?.text).toContain('93% do que entrou');
    expect(a?.text).toContain('Ainda faltam 16 dias');
  });

  it('categoria que acelerou, sem contar contas fixas', () => {
    const s = base([
      tx(on(1, 1), 'Farmácia', 20, { category: 'saude' }),
      tx(on(1, 3), 'Padaria', 40, { category: 'alimentacao' }),
      tx(on(1, 8), 'Restaurante', 60, { category: 'alimentacao' }),
      tx(on(0, 3), 'Restaurante Coco', 120, { category: 'alimentacao' }),
      tx(on(0, 7), 'Pizzaria', 90, { category: 'alimentacao' }),
      tx(on(0, 12), 'Hamburgueria', 70, { category: 'alimentacao' }),
    ]);
    const a = buildAlerts(s, NOW).find((x) => x.kind === 'categoria');
    expect(a?.id).toBe('categoria:alimentacao:2026-10');
    expect(a?.text).toContain('R$ 180,00 a mais do que até o dia 15 do mês passado');
  });

  it('sem dados, nenhum aviso', () => {
    expect(buildAlerts(createEmpty(NOW), NOW)).toHaveLength(0);
  });

  it('aviso visto não volta', () => {
    let s = base(utilities());
    const unseen = (x: State) => buildAlerts(x, NOW).filter((a) => !x.assistant.seen[a.id]);
    const first = unseen(s);
    expect(first.length).toBeGreaterThan(0);
    s = reducer(s, { type: 'alertsSeen', ids: first.map((a) => a.id) });
    expect(unseen(s)).toHaveLength(0);
  });

  it('o exemplo mostra o que o Baiu sabe fazer', () => {
    const demo = createDemo(NOW);
    const ids = buildAlerts(demo, NOW).map((a) => a.id);
    for (const prefix of ['item:alimentacao:acai', 'recorrente:f:gas', 'conta:f:luz', 'conta:assinaturas:netflix']) {
      expect(ids.some((id) => id.startsWith(prefix))).toBe(true);
    }
  });
});

describe('estado do assistente', () => {
  it('esconde valores do aviso quando "Ocultar valores" está ligado', () => {
    expect(maskValues('Gastou R$ 50,00 a mais, −R$ 1.234,56 no total')).toBe('Gastou R$ •••• a mais, R$ •••• no total');
  });

  it('aviso visto conta uma vez só', () => {
    let s = createEmpty(NOW);
    s = reducer(s, { type: 'alertsSeen', ids: ['a'] });
    const again = reducer(s, { type: 'alertsSeen', ids: ['a'] });
    expect(again).toBe(s);
    expect(Object.keys(s.assistant.seen)).toEqual(['a']);
  });

  it('a apresentação fica marcada como vista', () => {
    const s = reducer(createEmpty(NOW), { type: 'setAssistant', patch: { greeted: true } });
    expect(s.assistant.greeted).toBe(true);
  });

  it('dados antigos ganham o assistente com valores padrão', () => {
    const old = { ...createEmpty(NOW) } as Partial<State>;
    delete old.assistant;
    const s = migrate(old)!;
    expect(s.assistant).toEqual({ greeted: false, seen: {}, notified: {} });
    expect(s.settings.alerts).toBe(true);
  });

  it('dados da conversa que saiu do app ficam para trás; corrompidos são descartados sem quebrar', () => {
    const s = migrate({
      ...createEmpty(NOW),
      assistant: { chat: [{ id: 1 }, null], seen: 'x', consent: { version: 3 }, greeted: true, notified: { b: 'x' } },
    })!;
    expect(s.assistant).toEqual({ greeted: true, seen: {}, notified: { b: 'x' } });
  });
});

describe('notificação dos avisos', () => {
  it('fica entre 10h e 20h, pelo menos duas horas depois', () => {
    expect(nextSlot(new Date(2026, 9, 15, 7)).getHours()).toBe(10);
    expect(nextSlot(new Date(2026, 9, 15, 13, 30)).getHours()).toBe(15);
    const late = nextSlot(new Date(2026, 9, 15, 19));
    expect([late.getDate(), late.getHours()]).toEqual([16, 10]);
  });

  it('o texto nunca mostra valores', () => {
    const alerts = buildAlerts(createDemo(NOW), NOW);
    expect(digestBody(alerts)).not.toMatch(/R\$|\d+,\d{2}/);
    expect(digestBody(alerts.slice(0, 1))).toMatch(/Toque para ver\.$/);
  });
});
