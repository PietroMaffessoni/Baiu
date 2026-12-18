import { createAssistant, createBank, createDemo, createEmpty } from '@/data/demo';
import { IN_CATEGORIES } from '@/data/categories';
import type { Account, Assistant, Bill, Category, Settings, State, Tx } from '@/data/types';
import { ruleKey } from '@/lib/bank/categorize';
import { mergeBankSync } from '@/lib/bank/merge';
import type { SyncPayload } from '@/lib/bank/types';
import { computeFolego } from '@/lib/folego';
import { addMonth } from '@/lib/dates';
import { applyTx, newId, round2, validateTx } from '@/lib/ledger';
import { newlyEarned } from '@/lib/seals';

export type Action =
  | { type: 'hydrate'; state: State }
  | { type: 'onboard' }
  | { type: 'loadDemo' }
  | { type: 'exitDemo' }
  | { type: 'wipe' }
  | { type: 'setSetting'; key: keyof Settings; value: boolean }
  | { type: 'bankSync'; payload: SyncPayload; at: string }
  /** Desconecta um banco. `keep` mantém contas e movimentos como manuais. */
  | { type: 'bankUnlink'; itemId: string; keep: boolean }
  /** A pessoa corrigiu a categoria: vale para este e, aprendido, para os parecidos. */
  | { type: 'recategorize'; id: string; category: Category }
  | { type: 'confirmTxs'; ids: string[] }
  | { type: 'alertsSeen'; ids: string[] }
  | { type: 'alertsNotified'; ids: string[] }
  | { type: 'setAssistant'; patch: Partial<Pick<Assistant, 'greeted'>> }
  | { type: 'addAccount'; account: Account }
  | { type: 'updateAccount'; id: string; patch: Partial<Pick<Account, 'nickname' | 'balance' | 'dueDay' | 'limit'>> }
  | { type: 'removeAccount'; id: string }
  | { type: 'addTx'; tx: Tx }
  | { type: 'updateTx'; tx: Tx }
  | { type: 'removeTx'; id: string }
  | { type: 'addBill'; bill: Bill }
  | { type: 'updateBill'; bill: Bill }
  | { type: 'removeBill'; id: string }
  | { type: 'payBill'; id: string; accountId: string; date: string };

const MARKS_LIMIT = 200;

function mark(marks: Record<string, string>, ids: string[], at: string) {
  const next = { ...marks };
  for (const id of ids) next[id] ??= at;
  const keys = Object.keys(next);
  if (keys.length <= MARKS_LIMIT) return next;
  // os mais antigos saem primeiro
  keys.sort((a, b) => next[a].localeCompare(next[b]));
  for (const k of keys.slice(0, keys.length - MARKS_LIMIT)) delete next[k];
  return next;
}

const byIdOf = (s: State) => new Map(s.accounts.map((a) => [a.id, a]));

function withTx(s: State, tx: Tx): State {
  if (validateTx(tx, byIdOf(s))) return s;
  return { ...s, txs: [...s.txs, tx], accounts: applyTx(s.accounts, tx, 1) };
}

function withoutTx(s: State, id: string): State {
  const tx = s.txs.find((t) => t.id === id);
  if (!tx) return s;
  return { ...s, txs: s.txs.filter((t) => t.id !== id), accounts: applyTx(s.accounts, tx, -1) };
}

function core(s: State, action: Action): State {
  switch (action.type) {
    case 'hydrate':
      return action.state;
    case 'onboard':
      return { ...s, onboarded: true };
    case 'loadDemo':
      return {
        ...createDemo(),
        onboarded: true,
        settings: s.settings,
        assistant: createAssistant(),
        bank: createBank(),
      };
    case 'exitDemo':
      return {
        ...createEmpty(),
        onboarded: true,
        settings: { ...s.settings },
        assistant: createAssistant(),
        bank: createBank(),
      };
    case 'wipe':
      return createEmpty();
    case 'setSetting':
      return { ...s, settings: { ...s.settings, [action.key]: action.value } };

    case 'bankSync':
      return mergeBankSync(s, action.payload, new Date(action.at)).state;
    case 'bankUnlink': {
      const mine = (item?: string) => item === action.itemId;
      const items = s.bank.items.filter((i) => i.id !== action.itemId);
      if (action.keep) {
        // vira tudo manual: o saldo de agora fica, e os movimentos passam a valer como digitados
        return {
          ...s,
          accounts: s.accounts.map((a) => (mine(a.link?.item) ? { ...a, link: undefined } : a)),
          txs: s.txs.map((t) => (mine(t.ext?.item) ? { ...t, ext: undefined, review: undefined } : t)),
          holdings: s.holdings.map((h) => (mine(h.ext?.item) ? { ...h, ext: undefined } : h)),
          bank: { ...s.bank, items },
        };
      }
      const gone = new Set(s.accounts.filter((a) => mine(a.link?.item)).map((a) => a.id));
      return {
        ...s,
        accounts: s.accounts.filter((a) => !gone.has(a.id)),
        txs: s.txs.filter((t) => !mine(t.ext?.item) && !gone.has(t.accountId) && !gone.has(t.toAccountId ?? '')),
        holdings: s.holdings.filter((h) => !gone.has(h.accountId)),
        bills: s.bills.map((b) => (b.accountId && gone.has(b.accountId) ? { ...b, accountId: undefined } : b)),
        bank: { ...s.bank, items },
      };
    }
    case 'recategorize': {
      const tx = s.txs.find((t) => t.id === action.id);
      if (!tx || tx.kind === 'transferencia') return s;
      const incoming = (IN_CATEGORIES as Category[]).includes(action.category);
      if (action.category === 'transferencia' || incoming !== (tx.kind === 'entrada')) return s;
      const key = tx.ext ? ruleKey(tx.description) : null;
      const sameKind = (t: Tx) => t.kind === tx.kind;
      return {
        ...s,
        txs: s.txs.map((t) => {
          if (t.id === tx.id) return { ...t, category: action.category, review: undefined, catBy: 'pessoa' };
          // os parecidos que o Baiu ainda não tinha certeza (ou chutou) aprendem junto
          if (key && t.ext && t.catBy !== 'pessoa' && sameKind(t) && ruleKey(t.description) === key) {
            return { ...t, category: action.category, review: undefined, catBy: 'aprendida' };
          }
          return t;
        }),
        bank: key ? { ...s.bank, rules: { ...s.bank.rules, [key]: action.category } } : s.bank,
      };
    }
    case 'confirmTxs': {
      const ids = new Set(action.ids);
      return { ...s, txs: s.txs.map((t) => (ids.has(t.id) && t.review ? { ...t, review: undefined } : t)) };
    }

    case 'alertsSeen': {
      const at = new Date().toISOString();
      const fresh = action.ids.filter((id) => !s.assistant.seen[id]);
      if (fresh.length === 0) return s;
      return { ...s, assistant: { ...s.assistant, seen: mark(s.assistant.seen, fresh, at) } };
    }
    case 'alertsNotified': {
      const fresh = action.ids.filter((id) => !s.assistant.notified[id]);
      if (fresh.length === 0) return s;
      return {
        ...s,
        assistant: { ...s.assistant, notified: mark(s.assistant.notified, fresh, new Date().toISOString()) },
      };
    }
    case 'setAssistant': {
      const { greeted } = action.patch;
      if (typeof greeted !== 'boolean') return s;
      return { ...s, assistant: { ...s.assistant, greeted } };
    }

    case 'addAccount': {
      const a = action.account;
      if (!a.id || s.accounts.some((x) => x.id === a.id)) return s;
      return { ...s, accounts: [...s.accounts, { ...a, balance: round2(a.balance) }] };
    }
    case 'updateAccount':
      return {
        ...s,
        accounts: s.accounts.map((a) =>
          a.id === action.id
            ? {
                ...a,
                ...action.patch,
                // conta conectada: saldo, limite e vencimento vêm do banco
                ...(a.link ? { limit: a.limit, dueDay: a.dueDay } : null),
                balance:
                  action.patch.balance !== undefined && !a.link ? round2(action.patch.balance) : a.balance,
              }
            : a,
        ),
      };
    case 'removeAccount': {
      const id = action.id;
      const remote = s.accounts.find((a) => a.id === id)?.link?.remote;
      return {
        ...s,
        bank: remote ? { ...s.bank, hiddenAccounts: { ...s.bank.hiddenAccounts, [remote]: true } } : s.bank,
        accounts: s.accounts.filter((a) => a.id !== id),
        txs: s.txs.filter((t) => t.accountId !== id && t.toAccountId !== id),
        holdings: s.holdings.filter((h) => h.accountId !== id),
        bills: s.bills.map((b) => (b.accountId === id ? { ...b, accountId: undefined } : b)),
      };
    }

    case 'addTx': {
      const next = withTx(s, action.tx);
      if (next === s || !action.tx.billId) return next;
      return {
        ...next,
        bills: next.bills.map((b) =>
          b.id === action.tx.billId ? { ...b, paid: true, paidAt: action.tx.date, paidTxId: action.tx.id } : b,
        ),
      };
    }
    case 'updateTx': {
      const old = s.txs.find((t) => t.id === action.tx.id);
      if (!old) return s;
      if (old.ext) {
        // veio do banco: valor, data e conta são do banco; muda só o nome
        const description = action.tx.description.trim().slice(0, 80);
        return { ...s, txs: s.txs.map((t) => (t.id === old.id ? { ...t, description: description || t.description } : t)) };
      }
      const without = withoutTx(s, old.id);
      const next = withTx(without, { ...action.tx, billId: old.billId, createdAt: old.createdAt });
      if (next === without) return s;
      if (!old.billId) return next;
      // a data do pagamento acompanha o movimento editado
      return {
        ...next,
        bills: next.bills.map((b) => (b.id === old.billId && b.paid ? { ...b, paidAt: action.tx.date } : b)),
      };
    }
    case 'removeTx': {
      const tx = s.txs.find((t) => t.id === action.id);
      if (tx?.ext) {
        // apagado do Baiu, mas continua no banco: não volta na próxima busca
        const next = withoutTx(s, action.id);
        return {
          ...next,
          bills: next.bills.map((b) => (b.paidTxId === tx.id ? { ...b, paidTxId: undefined } : b)),
          bank: { ...next.bank, ignored: { ...next.bank.ignored, [tx.ext.id]: true } },
        };
      }
      const next = withoutTx(s, action.id);
      if (!tx?.billId) return next;
      // vencimento original já apagado: o do mês seguinte agora é independente e fica
      if (!next.bills.some((b) => b.id === tx.billId)) return next;
      // desfazer o pagamento volta o vencimento para "a pagar" e tira a recorrência gerada
      return {
        ...next,
        bills: next.bills
          .filter((b) => !(b.fromBillId === tx.billId && !b.paid))
          .map((b) => (b.id === tx.billId ? { ...b, paid: false, paidAt: undefined, paidTxId: undefined } : b)),
      };
    }

    case 'addBill':
      if (!(action.bill.amount > 0) || !action.bill.title.trim()) return s;
      return { ...s, bills: [...s.bills, action.bill] };
    case 'updateBill':
      return { ...s, bills: s.bills.map((b) => (b.id === action.bill.id ? action.bill : b)) };
    case 'removeBill':
      return { ...s, bills: s.bills.filter((b) => b.id !== action.id) };
    case 'payBill': {
      const bill = s.bills.find((b) => b.id === action.id);
      if (!bill || bill.paid) return s;
      const tx: Tx = {
        id: newId('t'),
        kind: 'saida',
        accountId: action.accountId,
        amount: bill.amount,
        description: bill.title.slice(0, 80),
        category: bill.category,
        method: s.accounts.find((a) => a.id === action.accountId)?.kind === 'cartao' ? 'cartao' : 'boleto',
        date: action.date,
        billId: bill.id,
        createdAt: new Date().toISOString(),
      };
      const paid = withTx(s, tx);
      if (paid === s) return s;
      let bills = paid.bills.map((b) =>
        b.id === bill.id ? { ...b, paid: true, paidAt: action.date, paidTxId: tx.id } : b,
      );
      if (bill.repeatMonthly) {
        bills = [
          ...bills,
          {
            ...bill,
            id: newId('b'),
            dueDate: addMonth(bill.dueDate),
            paid: false,
            paidAt: undefined,
            paidTxId: undefined,
            fromBillId: bill.id,
            createdAt: new Date().toISOString(),
          },
        ];
      }
      return { ...paid, bills };
    }
  }
}

/** Aplica a ação e carimba os selos que passaram a valer. */
export function reducer(s: State, action: Action): State {
  const next = core(s, action);
  if (next === s || action.type === 'hydrate' || action.type === 'wipe' || !next.onboarded) return next;
  const now = new Date();
  const earned = newlyEarned(next, computeFolego(next, now), now);
  if (earned.length === 0) return next;
  const seals = { ...next.seals };
  for (const id of earned) seals[id] = now.toISOString();
  return { ...next, seals };
}
