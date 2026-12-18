/* eslint-disable @typescript-eslint/no-require-imports -- os testes recarregam módulos com require */
import AsyncStorage from '@react-native-async-storage/async-storage';

import { createDemo, createEmpty } from '@/data/demo';
import type { State } from '@/data/types';
import { encryptString, toBase64 } from '../crypto';

// armazenamentos globais: sobrevivem ao jest.resetModules, como o disco do aparelho
jest.mock('@react-native-async-storage/async-storage', () => {
  const g = globalThis as unknown as { __as?: Map<string, string> };
  const m = (g.__as ??= new Map<string, string>());
  const api = {
    getItem: async (k: string) => m.get(k) ?? null,
    setItem: async (k: string, v: string) => void m.set(k, v),
    removeItem: async (k: string) => void m.delete(k),
    multiRemove: async (ks: string[]) => ks.forEach((k) => m.delete(k)),
    getAllKeys: async () => [...m.keys()],
    clear: async () => m.clear(),
  };
  return { __esModule: true, default: api };
});
// AES-GCM nativa simulada com a do Node. __aes: 'ok' (funciona), 'broken' (cifra errado) ou ausente (sem nativa)
jest.mock('expo-crypto', () => {
  const node = require('crypto');
  const B = require('buffer').Buffer;
  const g = globalThis as unknown as { __aes?: 'ok' | 'broken'; __aesDelays?: number[] };
  const wait = () => new Promise((r) => setTimeout(r, g.__aesDelays?.shift() ?? 0));
  class AESEncryptionKey {
    raw: Uint8Array;
    constructor(raw: Uint8Array) {
      this.raw = raw;
    }
    static async import(bytes: Uint8Array) {
      if (!g.__aes) throw new Error('sem cifra nativa');
      return new AESEncryptionKey(B.from(bytes));
    }
  }
  class AESSealedData {
    bytes: Uint8Array;
    constructor(bytes: Uint8Array) {
      this.bytes = bytes;
    }
    static fromCombined(b64: string) {
      return new AESSealedData(B.from(b64, 'base64'));
    }
    async combined(encoding?: string) {
      return encoding === 'base64' ? B.from(this.bytes).toString('base64') : new Uint8Array(this.bytes);
    }
  }
  return {
    getRandomBytes: (n: number) => new Uint8Array(node.randomBytes(n)),
    AESEncryptionKey,
    AESSealedData,
    aesEncryptAsync: async (plain: Uint8Array, key: AESEncryptionKey, opts: { nonce: { bytes: Uint8Array } }) => {
      await wait();
      const iv = B.from(opts.nonce.bytes);
      const c = node.createCipheriv('aes-256-gcm', key.raw, iv);
      const out = B.concat([iv, c.update(plain), c.final(), c.getAuthTag()]);
      if (g.__aes === 'broken') out[iv.length] ^= 1;
      return new AESSealedData(out);
    },
    aesDecryptAsync: async (sealed: AESSealedData, key: AESEncryptionKey) => {
      const b = sealed.bytes;
      const d = node.createDecipheriv('aes-256-gcm', key.raw, b.subarray(0, 12));
      d.setAuthTag(b.subarray(b.length - 16));
      return new Uint8Array(B.concat([d.update(b.subarray(12, b.length - 16)), d.final()]));
    },
  };
});
jest.mock('expo-secure-store', () => {
  const g = globalThis as unknown as { __ss?: Map<string, string> };
  const m = (g.__ss ??= new Map<string, string>());
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 1,
    __store: m,
    getItemAsync: jest.fn(async (k: string) => m.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => void m.set(k, v)),
    deleteItemAsync: jest.fn(async (k: string) => void m.delete(k)),
  };
});

const B = require('buffer').Buffer;
const secure = (require('expo-secure-store') as { __store: Map<string, string> }).__store;
const random = (n: number) => new Uint8Array(require('crypto').randomBytes(n));

const aes = globalThis as unknown as { __aes?: 'ok' | 'broken'; __aesDelays?: number[] };

beforeEach(async () => {
  await AsyncStorage.clear();
  secure.clear();
  jest.resetModules();
  delete aes.__aes;
  delete aes.__aesDelays;
});

const withAccount = () => {
  const s = createEmpty();
  return { ...s, onboarded: true, accounts: [{ id: 'a', bankId: 'nubank', kind: 'corrente' as const, balance: 1234.5, createdAt: s.createdAt }] };
};

describe('cofre por conta', () => {
  it('cada conta lê só os próprios dados, cifrados', async () => {
    const vault = require('../vault') as typeof import('../vault');
    await vault.saveState('u1', withAccount());
    expect((await vault.loadState('u1')).status).toBe('ok');
    expect((await vault.loadState('u2')).status).toBe('empty');
    const keys = await AsyncStorage.getAllKeys();
    const blob = (await AsyncStorage.getItem(keys.find((k) => k.includes('u1'))!))!;
    expect(blob.startsWith('b1.')).toBe(true);
    expect(blob).not.toContain('nubank');
  });

  it('o arquivo de uma conta não abre com a chave de outra', async () => {
    const vault = require('../vault') as typeof import('../vault');
    await vault.saveState('u1', withAccount());
    await vault.saveState('u2', createEmpty());
    const blob1 = (await AsyncStorage.getItem('baiu:vault:v3:u1'))!;
    await AsyncStorage.setItem('baiu:vault:v3:u2', blob1);
    jest.resetModules();
    const fresh = require('../vault') as typeof import('../vault');
    expect((await fresh.loadState('u2')).status).toBe('unreadable');
  });

  it('a primeira conta adota os dados da versão sem login', async () => {
    const key = random(32);
    secure.set('baiu.vault.key.v1', toBase64(key));
    await AsyncStorage.setItem('baiu:vault:v2', encryptString(JSON.stringify(withAccount()), key, random(24)));
    const vault = require('../vault') as typeof import('../vault');
    const r = await vault.loadState('u1');
    expect(r.status).toBe('ok');
    if (r.status === 'ok') expect(r.state.accounts[0].balance).toBe(1234.5);
    expect(await AsyncStorage.getItem('baiu:vault:v2')).toBeNull();
    expect(secure.has('baiu.vault.key.v1')).toBe(false);
    // a segunda conta não vê nada
    expect((await vault.loadState('u2')).status).toBe('empty');
  });

  it('dados de exemplo antigos não são adotados', async () => {
    const key = random(32);
    secure.set('baiu.vault.key.v1', toBase64(key));
    await AsyncStorage.setItem('baiu:vault:v2', encryptString(JSON.stringify({ ...createDemo(), demo: true }), key, random(24)));
    const vault = require('../vault') as typeof import('../vault');
    expect((await vault.loadState('u1')).status).toBe('empty');
  });

  it('depois de excluir a conta, nenhuma gravação atrasada recria o cofre', async () => {
    const vault = require('../vault') as typeof import('../vault');
    await vault.saveState('u1', withAccount());
    vault.blockSaves('u1', true);
    await vault.saveState('u1', withAccount());
    await vault.wipeVault('u1', { forever: true });
    await vault.saveState('u1', withAccount());
    expect(await AsyncStorage.getItem('baiu:vault:v3:u1')).toBeNull();
    expect([...secure.keys()].some((k) => k.endsWith('.u1'))).toBe(false);
  });

  it('exclusão que falhou libera as gravações de novo', async () => {
    const vault = require('../vault') as typeof import('../vault');
    vault.blockSaves('u1', true);
    vault.blockSaves('u1', false);
    await vault.saveState('u1', withAccount());
    expect(await AsyncStorage.getItem('baiu:vault:v3:u1')).not.toBeNull();
  });
});

describe('cifra nativa do aparelho', () => {
  const blobOf = async (owner: string) => (await AsyncStorage.getItem(`baiu:vault:v3:${owner}`))!;

  it('grava em AES-GCM nativa e lê de volta', async () => {
    aes.__aes = 'ok';
    const vault = require('../vault') as typeof import('../vault');
    const base = withAccount();
    const state: State = { ...base, accounts: [{ ...base.accounts[0], nickname: 'Pão de Açúcar 🐡' }] };
    await vault.saveState('u1', state);
    const blob = await blobOf('u1');
    expect(blob.startsWith('b2.')).toBe(true);
    expect(blob).not.toContain('nubank');
    jest.resetModules();
    const fresh = require('../vault') as typeof import('../vault');
    const r = await fresh.loadState('u1');
    expect(r.status).toBe('ok');
    if (r.status === 'ok') expect(r.state.accounts[0].nickname).toBe('Pão de Açúcar 🐡');
  });

  it('cofre antigo em b1 abre e passa para a nativa na gravação seguinte', async () => {
    const old = require('../vault') as typeof import('../vault');
    await old.saveState('u1', withAccount());
    expect((await blobOf('u1')).startsWith('b1.')).toBe(true);
    jest.resetModules();
    aes.__aes = 'ok';
    const vault = require('../vault') as typeof import('../vault');
    const r = await vault.loadState('u1');
    expect(r.status).toBe('ok');
    if (r.status !== 'ok') return;
    await vault.saveState('u1', r.state);
    expect((await blobOf('u1')).startsWith('b2.')).toBe(true);
    expect(await vault.loadState('u1')).toEqual(r);
  });

  it('conteúdo alterado ou chave de outra conta não abrem', async () => {
    aes.__aes = 'ok';
    const vault = require('../vault') as typeof import('../vault');
    await vault.saveState('u1', withAccount());
    await vault.saveState('u2', createEmpty());
    const blob = await blobOf('u1');
    const raw = B.from(blob.slice(3), 'base64');
    raw[20] ^= 1;
    await AsyncStorage.setItem('baiu:vault:v3:u1', 'b2.' + raw.toString('base64'));
    await AsyncStorage.setItem('baiu:vault:v3:u2', blob);
    expect((await vault.loadState('u1')).status).toBe('unreadable');
    expect((await vault.loadState('u2')).status).toBe('unreadable');
  });

  it('se a nativa não confere na ida e volta, grava em b1 e nada se perde', async () => {
    aes.__aes = 'broken';
    const vault = require('../vault') as typeof import('../vault');
    await vault.saveState('u1', withAccount());
    await vault.saveState('u1', withAccount());
    expect((await blobOf('u1')).startsWith('b1.')).toBe(true);
    expect((await vault.loadState('u1')).status).toBe('ok');
  });

  it('gravações terminam na ordem em que foram pedidas', async () => {
    aes.__aes = 'ok';
    // a primeira cifra demora mais que a segunda
    aes.__aesDelays = [0, 60, 0];
    const vault = require('../vault') as typeof import('../vault');
    const older = { ...withAccount() };
    const newer = { ...withAccount(), accounts: [{ ...withAccount().accounts[0], balance: 99 }] };
    await Promise.all([vault.saveState('u1', older), vault.saveState('u1', newer)]);
    const r = await vault.loadState('u1');
    expect(r.status === 'ok' && r.state.accounts[0].balance).toBe(99);
  });

  it('uma gravação ainda cifrando não recria o cofre apagado depois dela', async () => {
    aes.__aes = 'ok';
    aes.__aesDelays = [0, 60];
    const vault = require('../vault') as typeof import('../vault');
    await vault.saveState('u1', withAccount());
    const pending = vault.saveState('u1', withAccount());
    await vault.wipeVault('u1');
    await pending;
    expect(await AsyncStorage.getItem('baiu:vault:v3:u1')).toBeNull();
    expect((await vault.loadState('u1')).status).toBe('empty');
  });
});

describe('sessão de login cifrada', () => {
  it('guarda o token cifrado e lê de volta', async () => {
    const { sessionStorage } = require('../auth/session-storage') as typeof import('../auth/session-storage');
    const token = JSON.stringify({ access_token: 'eyJ.segredo.123', user: { id: 'u1' } });
    await sessionStorage.setItem('session', token);
    const raw = (await AsyncStorage.getItem('baiu:auth:session'))!;
    expect(raw.startsWith('b1.')).toBe(true);
    expect(raw).not.toContain('segredo');
    expect(await sessionStorage.getItem('session')).toBe(token);
  });

  it('conteúdo alterado invalida a sessão', async () => {
    const { sessionStorage } = require('../auth/session-storage') as typeof import('../auth/session-storage');
    await sessionStorage.setItem('session', '{"a":1}');
    const raw = (await AsyncStorage.getItem('baiu:auth:session'))!;
    await AsyncStorage.setItem('baiu:auth:session', raw.slice(0, -4) + 'AAAA');
    expect(await sessionStorage.getItem('session')).toBeNull();
    expect(await AsyncStorage.getItem('baiu:auth:session')).toBeNull();
  });

  it('sem a chave do aparelho, não há sessão', async () => {
    const { sessionStorage } = require('../auth/session-storage') as typeof import('../auth/session-storage');
    await sessionStorage.setItem('session', '{"a":1}');
    secure.clear();
    jest.resetModules();
    const fresh = require('../auth/session-storage') as typeof import('../auth/session-storage');
    expect(await fresh.sessionStorage.getItem('session')).toBeNull();
  });
});
