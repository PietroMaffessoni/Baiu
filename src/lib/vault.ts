import AsyncStorage from '@react-native-async-storage/async-storage';
import { AESEncryptionKey, AESSealedData, aesDecryptAsync, aesEncryptAsync, getRandomBytes } from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

import type { State } from '@/data/types';
import {
  decryptString,
  encryptString,
  fromBase64,
  KEY_BYTES,
  NONCE_BYTES,
  toBase64,
  utf8Decode,
  utf8Encode,
} from './crypto';
import { migrate } from './migrate';

/**
 * Cofre local, um por conta. Os dados ficam cifrados no AsyncStorage; a chave
 * de cada conta fica no Keychain (iOS) ou no Keystore (Android), presa a este
 * aparelho e fora de backups. Quem entra com outra conta no mesmo aparelho
 * não consegue ler os dados da anterior.
 *
 * A cifra é a AES-256-GCM nativa do aparelho ("b2."), que roda fora da linha do
 * JavaScript: gravar e abrir um cofre grande não trava a tela. Cofres gravados
 * antes, com a XChaCha20 em JavaScript ("b1."), continuam abrindo e passam para
 * a nativa na gravação seguinte. Se a nativa falhar, o cofre volta a ser gravado
 * em "b1.": nunca fica sem cifra nem ilegível.
 */
const KEY_OPTS: SecureStore.SecureStoreOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const keyId = (owner: string) => `baiu.vault.key.v1.${owner.replace(/[^A-Za-z0-9._-]/g, '_')}`;
const dataId = (owner: string) => `baiu:vault:v3:${owner}`;

/** Cofre único da versão 1.0, antes das contas. É adotado pela primeira conta que entrar. */
const LEGACY_KEY_ID = 'baiu.vault.key.v1';
const LEGACY_DATA_ID = 'baiu:vault:v2';
const OLDEST_IDS = ['baiu:state:v1'];

const keys = new Map<string, Uint8Array>();
/** Contas apagadas nesta sessão: nenhuma gravação atrasada pode recriar o cofre. */
const erased = new Set<string>();

async function readKey(id: string): Promise<Uint8Array | null> {
  const stored = await SecureStore.getItemAsync(id, KEY_OPTS);
  if (!stored) return null;
  const key = fromBase64(stored);
  return key.length === KEY_BYTES ? key : null;
}

async function ownerKey(owner: string, create: boolean): Promise<Uint8Array | null> {
  const hit = keys.get(owner);
  if (hit) return hit;
  let key = await readKey(keyId(owner));
  if (!key && create) {
    key = getRandomBytes(KEY_BYTES);
    await SecureStore.setItemAsync(keyId(owner), toBase64(key), KEY_OPTS);
  }
  if (key) keys.set(owner, key);
  return key;
}

export type LoadResult = { status: 'empty' } | { status: 'ok'; state: State } | { status: 'unreadable' };

const NATIVE = 'b2.';
const IV_BYTES = 12;
const TAG_BYTES = 16;

/** A mesma chave, importada uma vez para a cifra nativa. */
const nativeKeys = new WeakMap<Uint8Array, Promise<AESEncryptionKey>>();
function nativeKey(key: Uint8Array) {
  let hit = nativeKeys.get(key);
  if (!hit) {
    hit = AESEncryptionKey.import(key);
    hit.catch(() => nativeKeys.delete(key));
    nativeKeys.set(key, hit);
  }
  return hit;
}

async function sealNative(plain: Uint8Array, key: Uint8Array): Promise<string> {
  const sealed = await aesEncryptAsync(plain, await nativeKey(key), { nonce: { bytes: getRandomBytes(IV_BYTES) } });
  return NATIVE + (await sealed.combined('base64'));
}

async function openNative(blob: string, key: Uint8Array): Promise<Uint8Array> {
  const sealed = AESSealedData.fromCombined(blob.slice(NATIVE.length), { ivLength: IV_BYTES, tagLength: TAG_BYTES });
  return aesDecryptAsync(sealed, await nativeKey(key));
}

function sameBytes(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/**
 * A cifra nativa nesta sessão: 'unknown' até a primeira gravação, que confere a
 * ida e volta antes de confiar nela; 'off' se algo falhou, e aí vale a "b1.".
 */
let native: 'unknown' | 'ok' | 'off' = 'unknown';

async function seal(text: string, key: Uint8Array): Promise<string> {
  if (native !== 'off') {
    try {
      const plain = utf8Encode(text);
      const blob = await sealNative(plain, key);
      if (native === 'ok' || sameBytes(await openNative(blob, key), plain)) {
        native = 'ok';
        return blob;
      }
    } catch {
      // sem a cifra nativa neste aparelho: segue com a de JavaScript
    }
    native = 'off';
  }
  return encryptString(text, key, getRandomBytes(NONCE_BYTES));
}

async function open(blob: string, key: Uint8Array): Promise<State | null> {
  try {
    const text = blob.startsWith(NATIVE) ? utf8Decode(await openNative(blob, key)) : decryptString(blob, key);
    return migrate(JSON.parse(text));
  } catch {
    return null;
  }
}

/**
 * Gravações e exclusões em fila, na ordem em que foram pedidas. Com a cifra
 * assíncrona, uma gravação antiga não pode terminar depois de uma nova nem
 * recriar um cofre que acabou de ser apagado.
 */
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const run = queue.then(job);
  queue = run.catch(() => {});
  return run;
}

/** Traz os dados da versão sem contas para a conta que acabou de entrar. */
async function adoptLegacy(owner: string): Promise<State | null> {
  const blob = await AsyncStorage.getItem(LEGACY_DATA_ID);
  if (!blob) return null;
  const key = await readKey(LEGACY_KEY_ID);
  const state = key ? await open(blob, key) : null;
  await AsyncStorage.removeItem(LEGACY_DATA_ID);
  await SecureStore.deleteItemAsync(LEGACY_KEY_ID, KEY_OPTS).catch(() => {});
  if (!state || state.demo || state.accounts.length === 0) return null;
  const adopted = { ...state, onboarded: true };
  await saveState(owner, adopted);
  return adopted;
}

export async function loadState(owner: string): Promise<LoadResult> {
  await AsyncStorage.multiRemove(OLDEST_IDS).catch(() => {});
  const blob = await AsyncStorage.getItem(dataId(owner));
  if (!blob) {
    const adopted = await adoptLegacy(owner).catch(() => null);
    return adopted ? { status: 'ok', state: adopted } : { status: 'empty' };
  }
  const key = await ownerKey(owner, false);
  if (!key) return { status: 'unreadable' };
  const state = await open(blob, key);
  return state ? { status: 'ok', state } : { status: 'unreadable' };
}

export function saveState(owner: string, state: State): Promise<void> {
  if (erased.has(owner)) return Promise.resolve();
  // o retrato é tirado agora, na ordem dos pedidos; a cifra vem na vez dele na fila
  const text = JSON.stringify(state);
  return enqueue(async () => {
    if (erased.has(owner)) return;
    const key = (await ownerKey(owner, true))!;
    const blob = await seal(text, key);
    if (erased.has(owner)) return;
    await AsyncStorage.setItem(dataId(owner), blob);
  });
}

/** Apaga os dados e a chave da conta. Uma chave nova é criada na próxima gravação. */
export function wipeVault(owner: string, opts: { forever?: boolean } = {}): Promise<void> {
  if (opts.forever) erased.add(owner);
  return enqueue(async () => {
    keys.delete(owner);
    await AsyncStorage.removeItem(dataId(owner));
    await SecureStore.deleteItemAsync(keyId(owner), KEY_OPTS);
  });
}

/** Suspende as gravações de uma conta (durante a exclusão dela). */
export function blockSaves(owner: string, on: boolean) {
  if (on) erased.add(owner);
  else erased.delete(owner);
}
