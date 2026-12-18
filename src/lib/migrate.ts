import { createAssistant, createBank, DEFAULT_SETTINGS } from '@/data/demo';
import type { Assistant, Bank, BankItem, State } from '@/data/types';

/**
 * Normaliza o que veio do disco. Campos novos ganham valor padrão; formatos
 * desconhecidos são recusados em vez de quebrar o app.
 */
export function migrate(raw: unknown): State | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Partial<State>;
  if (s.version !== 2) return null;
  if (!Array.isArray(s.accounts) || !Array.isArray(s.txs)) return null;
  return {
    version: 2,
    onboarded: !!s.onboarded,
    demo: !!s.demo,
    settings: { ...DEFAULT_SETTINGS, ...(s.settings ?? {}) },
    assistant: migrateAssistant(s.assistant),
    bank: migrateBank(s.bank),
    accounts: s.accounts,
    txs: s.txs,
    bills: Array.isArray(s.bills) ? s.bills : [],
    holdings: Array.isArray(s.holdings)
      ? s.holdings.map((h) => ({ ...h, yields: Array.isArray(h.yields) ? h.yields : [] }))
      : [],
    seals: s.seals && typeof s.seals === 'object' ? s.seals : {},
    createdAt: s.createdAt ?? new Date().toISOString(),
  };
}

/** Um objeto simples (não lista), como os mapas de id guardados no estado. */
const isMap = <V>(v: unknown): v is Record<string, V> => !!v && typeof v === 'object' && !Array.isArray(v);

function migrateAssistant(raw: Partial<Assistant> | undefined): Assistant {
  if (!raw || typeof raw !== 'object') return createAssistant();
  // campos da conversa com IA, que saiu do app, ficam para trás
  return {
    greeted: !!raw.greeted,
    seen: isMap<string>(raw.seen) ? raw.seen : {},
    notified: isMap<string>(raw.notified) ? raw.notified : {},
  };
}

function migrateBank(raw: Partial<Bank> | undefined): Bank {
  const base = createBank();
  if (!raw || typeof raw !== 'object') return base;
  const items = Array.isArray(raw.items)
    ? raw.items.filter(
        (i): i is BankItem => !!i && typeof i.id === 'string' && typeof i.name === 'string' && typeof i.connectedAt === 'string',
      )
    : [];
  return {
    items,
    ignored: isMap<true>(raw.ignored) ? raw.ignored : {},
    hiddenAccounts: isMap<true>(raw.hiddenAccounts) ? raw.hiddenAccounts : {},
    rules: isMap<Bank['rules'][string]>(raw.rules) ? raw.rules : {},
  };
}
