import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Baiu } from '@/components/baiu/baiu';
import { BankMark } from '@/components/bank-mark';
import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { MAX_CENTS } from '@/components/keypad';
import { Plate, Rule } from '@/components/layout';
import { Mark } from '@/components/mark';
import { BANKS, bankById, KIND_HINT, KIND_LABEL } from '@/data/banks';
import type { Account, AccountKind } from '@/data/types';
import { INVEST_TAB_ENABLED } from '@/lib/features';
import { computeFolego } from '@/lib/folego';
import { newId } from '@/lib/ledger';
import { brlParts } from '@/lib/money';
import { close } from '@/lib/nav';
import { useFolego, useStore } from '@/store/store';
import { T } from '@/theme/text';
import { color, currentScheme, font, gutter, radius, themed } from '@/theme/tokens';

type Step = 'banco' | 'tipo' | 'valor' | 'pronto';
const ORDER: Step[] = ['banco', 'tipo', 'valor'];

const KINDS: { kind: AccountKind; icon: IconName }[] = [
  { kind: 'corrente', icon: 'bank' },
  { kind: 'reserva', icon: 'vault' },
  { kind: 'cartao', icon: 'card' },
  { kind: 'investimento', icon: 'growth' },
];

const tick = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

export default function NovaConta() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const presetKind =
    (['corrente', 'reserva', 'cartao', 'investimento'] as const).find((k) => k === params.kind) ?? null;
  const { state, dispatch } = useStore();
  const folego = useFolego();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>('banco');
  const [bankId, setBankId] = useState<string | null>(null);
  const [kind, setKind] = useState<AccountKind | null>(presetKind);
  const [cents, setCents] = useState(0);
  const [nick, setNick] = useState('');
  const [due, setDue] = useState(10);
  const [query, setQuery] = useState('');
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [result, setResult] = useState<{ before: number; after: number; beforeMood: string; afterMood: string } | null>(
    null,
  );

  const banks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? BANKS.filter((b) => b.name.toLowerCase().includes(q)) : BANKS;
  }, [query]);

  const back = () => {
    if (step === 'banco' || step === 'pronto') close();
    else if (step === 'valor' && presetKind) setStep('banco');
    else setStep(ORDER[ORDER.indexOf(step) - 1]);
  };

  const add = () => {
    if (!bankId || !kind) return;
    const account: Account = {
      id: newId('a'),
      bankId,
      kind,
      nickname: nick.trim() || undefined,
      balance: cents / 100,
      dueDay: kind === 'cartao' ? due : undefined,
      createdAt: new Date().toISOString(),
    };
    const after = computeFolego({ ...state, accounts: [...state.accounts, account] });
    setResult({ before: folego.score, after: after.score, beforeMood: folego.mood.label, afterMood: after.mood.label });
    dispatch({ type: 'addAccount', account });
    setCreatedId(account.id);
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setStep('pronto');
  };

  const restart = () => {
    setBankId(null);
    setKind(presetKind);
    setCents(0);
    setNick('');
    setQuery('');
    setResult(null);
    setStep('banco');
  };

  const stepIndex = ORDER.indexOf(step);

  return (
    <View style={[styles.screen, { paddingTop: Platform.OS === 'ios' ? 10 : insets.top + 6 }]}>
      <View style={styles.header}>
        {step !== 'pronto' ? (
          <Pressable onPress={back} hitSlop={10} style={styles.headerBtn} accessibilityRole="button">
            <T variant="body" tone="action">
              {step === 'banco' ? 'Cancelar' : 'Voltar'}
            </T>
          </Pressable>
        ) : (
          <View style={styles.headerBtn} />
        )}
        {step !== 'pronto' && (
          <View style={styles.dots} accessible accessibilityLabel={`Passo ${stepIndex + 1} de 3`}>
            {ORDER.map((s, i) => (
              <View key={s} style={[styles.dot, i <= stepIndex && styles.dotOn, i === stepIndex && styles.dotNow]} />
            ))}
          </View>
        )}
        <View style={styles.headerBtn} />
      </View>

      {step === 'banco' && (
        <Animated.View entering={FadeIn.duration(180)} style={{ flex: 1 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
            <View style={styles.pad}>
              {!state.demo ? (
                <Pressable
                  onPress={() => router.replace('/conectar')}
                  accessibilityRole="button"
                  accessibilityLabel="Conectar pelo Open Finance"
                  style={({ pressed }) => [styles.connect, pressed && { backgroundColor: color.surfaceHi }]}>
                  <View style={styles.connectGlyph}>
                    <Icon name="link" size={18} tint={color.onAction} weight="semibold" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T variant="bodyStrong">Conectar pelo Open Finance</T>
                    <T variant="caption" tone="ink2">
                      Recomendado. Saldos, cartões, investimentos e movimentos entram sozinhos.
                    </T>
                  </View>
                  <Icon name="chevron" size={13} tint={color.ink3} weight="semibold" />
                </Pressable>
              ) : null}
              <T variant="title1" style={!state.demo ? { marginTop: 24 } : undefined}>
                {state.demo ? 'Qual é o banco?' : 'Ou cadastre à mão'}
              </T>
              <T variant="callout" tone="ink2" style={{ marginTop: 4 }}>
                {state.demo
                  ? 'Cadastre as contas onde você recebe e paga. Uma de cada vez.'
                  : 'Para contas que não estão no Open Finance, ou se preferir digitar. Qual é o banco?'}
              </T>
              <View style={styles.search}>
                <Icon name="search" size={17} tint={color.ink3} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Buscar instituição"
                  placeholderTextColor={color.ink3}
                  selectionColor={color.action}
                  keyboardAppearance={currentScheme()}
                  autoCorrect={false}
                  style={styles.searchInput}
                  accessibilityLabel="Buscar instituição"
                />
              </View>
            </View>
            <View style={styles.pad}>
              <Plate style={{ paddingHorizontal: 14 }}>
                {banks.map((b, i) => (
                  <View key={b.id}>
                    {i > 0 && <Rule inset={54} />}
                    <Pressable
                      onPress={() => {
                        tick();
                        setBankId(b.id);
                        setStep(presetKind ? 'valor' : 'tipo');
                      }}
                      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
                      accessibilityRole="button">
                      <BankMark bankId={b.id} size={40} />
                      <T variant="bodyStrong" style={{ flex: 1 }}>
                        {b.name}
                      </T>
                      <Icon name="chevron" size={14} tint={color.ink3} weight="semibold" />
                    </Pressable>
                  </View>
                ))}
                {banks.length === 0 && (
                  <T variant="callout" tone="ink3" style={{ paddingVertical: 16 }}>
                    Nenhuma instituição com esse nome. Escolha “Outra instituição”.
                  </T>
                )}
              </Plate>
              <View style={styles.soon}>
                <Icon name="lock" size={15} tint={color.ink3} />
                <T variant="caption" tone="ink3" style={{ flex: 1 }}>
                  Você informa o saldo e o Baiu acompanha a partir daí. Nenhuma senha de banco é pedida, e tudo fica só
                  neste aparelho, criptografado.
                </T>
              </View>
            </View>
          </ScrollView>
        </Animated.View>
      )}

      {step === 'tipo' && bankId && (
        <Animated.View entering={FadeIn.duration(180)} style={[styles.pad, { flex: 1 }]}>
          <View style={styles.bankLine}>
            <BankMark bankId={bankId} size={28} />
            <T variant="calloutStrong" tone="ink2">
              {bankById(bankId).name}
            </T>
          </View>
          <T variant="title1">Que tipo de conta é?</T>
          <Plate style={{ paddingHorizontal: 14, marginTop: 20 }}>
            {KINDS.map((k, i) => (
              <View key={k.kind}>
                {i > 0 && <Rule inset={54} />}
                <Pressable
                  onPress={() => {
                    tick();
                    setKind(k.kind);
                    setTimeout(() => setStep('valor'), 160);
                  }}
                  style={({ pressed }) => [styles.row, { minHeight: 72 }, pressed && styles.rowPressed]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: kind === k.kind }}>
                  <View style={styles.kindGlyph}>
                    <Icon name={k.icon} size={19} tint={color.action} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T variant="bodyStrong">{KIND_LABEL[k.kind]}</T>
                    <T variant="caption" tone="ink3">
                      {KIND_HINT[k.kind]}
                    </T>
                  </View>
                  <Mark state={kind === k.kind ? 'cheia' : 'vazia'} />
                </Pressable>
              </View>
            ))}
          </Plate>
        </Animated.View>
      )}

      {step === 'valor' && bankId && kind && (
        <Animated.View entering={FadeIn.duration(180)} style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{ flexGrow: 1 }}>
            <View style={styles.pad}>
              <View style={styles.bankLine}>
                <BankMark bankId={bankId} size={28} />
                <T variant="calloutStrong" tone="ink2">
                  {bankById(bankId).name} · {KIND_LABEL[kind]}
                </T>
              </View>
              <T variant="title1">
                {kind === 'cartao'
                  ? 'Qual o valor da fatura atual?'
                  : kind === 'investimento'
                    ? 'Quanto está parado na corretora?'
                    : 'Quanto tem nela hoje?'}
              </T>
              {kind === 'investimento' && (
                <T variant="caption" tone="ink3" style={{ marginTop: 6 }}>
                  Só o dinheiro fora das aplicações. Cada investimento você cadastra em seguida.
                </T>
              )}
              <Amount cents={cents} />
              <TextInput
                value={nick}
                onChangeText={setNick}
                placeholder="Apelido, se quiser. Ex.: Reserva da viagem"
                placeholderTextColor={color.ink3}
                selectionColor={color.action}
                keyboardAppearance={currentScheme()}
                maxLength={32}
                style={styles.nick}
                accessibilityLabel="Apelido da conta, opcional"
              />
              {kind === 'cartao' && (
                <View style={{ marginTop: 14 }}>
                  <T variant="caption" tone="ink2" style={{ marginBottom: 8 }}>
                    Dia do vencimento
                  </T>
                  <View style={styles.chips}>
                    {[5, 10, 15, 20, 25].map((d) => (
                      <Pressable
                        key={d}
                        onPress={() => {
                          tick();
                          setDue(d);
                        }}
                        accessibilityRole="radio"
                        accessibilityState={{ checked: due === d }}
                        style={[styles.chip, due === d && styles.chipOn]}>
                        <T variant="calloutStrong" tabular style={{ color: due === d ? color.onAction : color.ink }}>
                          {d}
                        </T>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
            </View>
            <View style={{ flex: 1 }} />
            <Keypad
              onDigit={(d) => setCents((c) => (c * 10 + d > MAX_CENTS ? c : c * 10 + d))}
              onDouble={() => setCents((c) => (c * 100 > MAX_CENTS ? c : c * 100))}
              onBack={() => setCents((c) => Math.floor(c / 10))}
            />
            <View style={[styles.pad, { paddingBottom: insets.bottom + 16, paddingTop: 8 }]}>
              <Button label="Adicionar conta" onPress={add} />
            </View>
          </ScrollView>
        </Animated.View>
      )}

      {step === 'pronto' && result && (
        <Animated.View
          entering={FadeIn.duration(240)}
          style={[styles.pad, styles.done, { paddingBottom: insets.bottom + 16 }]}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Baiu score={result.after} width={196} interactive />
            <Animated.View
              entering={FadeInDown.delay(250).duration(320)}
              style={{ alignItems: 'center', marginTop: 18 }}>
              <T variant="hero" align="center">
                Conta adicionada
              </T>
              <T variant="body" tone="ink2" align="center" style={{ marginTop: 6, maxWidth: 300 }}>
                {result.afterMood !== result.beforeMood
                  ? `O Baiu ficou ${result.afterMood.toLowerCase()}. Segure ele para ver.`
                  : result.after > result.before
                    ? 'O Baiu ganhou fôlego com essa conta.'
                    : 'Tudo registrado. O Baiu acompanha essa conta a partir de agora.'}
              </T>
              <View style={styles.delta}>
                <T variant="calloutStrong" tone="ink2" tabular>
                  Fôlego {result.before}
                </T>
                <Icon name="chevron" size={12} tint={color.ink3} weight="semibold" />
                <T variant="calloutStrong" tone={result.after > result.before ? 'action' : 'ink'} tabular>
                  {result.after}
                </T>
              </View>
            </Animated.View>
          </View>
          <View style={{ gap: 6 }}>
            {kind === 'investimento' && createdId && INVEST_TAB_ENABLED ? (
              <>
                <Button
                  label="Adicionar investimentos"
                  onPress={() => router.replace({ pathname: '/investimento/novo', params: { accountId: createdId } })}
                />
                <Button label="Depois" kind="quiet" onPress={() => close()} />
              </>
            ) : (
              <>
                <Button label="Concluir" onPress={() => close()} />
                <Button label="Adicionar outra conta" kind="quiet" onPress={restart} />
              </>
            )}
          </View>
        </Animated.View>
      )}
    </View>
  );
}

function Amount({ cents }: { cents: number }) {
  const p = brlParts(cents / 100);
  const empty = cents === 0;
  return (
    <View style={styles.amount} accessible accessibilityLabel={`${p.int} reais e ${p.cents} centavos`}>
      <Text allowFontScaling={false} style={[styles.amountSmall, { color: color.ink2 }]}>
        R$
      </Text>
      <Text allowFontScaling={false} style={[styles.amountInt, empty && { color: color.ink3 }]}>
        {p.int}
      </Text>
      <Text allowFontScaling={false} style={[styles.amountSmall, { color: empty ? color.ink3 : color.ink2 }]}>
        ,{p.cents}
      </Text>
    </View>
  );
}

function Keypad({
  onDigit,
  onDouble,
  onBack,
}: {
  onDigit: (d: number) => void;
  onDouble: () => void;
  onBack: () => void;
}) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back'];
  return (
    <View style={styles.keypad}>
      {keys.map((k) => (
        <Pressable
          key={k}
          onPress={() => {
            tick();
            if (k === 'back') onBack();
            else if (k === '00') onDouble();
            else onDigit(Number(k));
          }}
          style={({ pressed }) => [styles.key, pressed && { backgroundColor: color.surface }]}
          accessibilityRole="button"
          accessibilityLabel={k === 'back' ? 'Apagar' : k}>
          {k === 'back' ? (
            <Icon name="backspace" size={22} tint={color.ink2} />
          ) : (
            <Text allowFontScaling={false} style={styles.keyText}>
              {k}
            </Text>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = themed(() => ({
  connect: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    padding: 14,
    borderRadius: radius.plate,
    borderCurve: 'continuous',
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.lineStrong,
  },
  connectGlyph: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.action,
  },
  screen: { flex: 1, backgroundColor: color.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: gutter - 4,
    minHeight: 48,
    marginBottom: 8,
  },
  headerBtn: { minWidth: 72, minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 18, height: 4, borderRadius: 2, backgroundColor: color.line },
  dotOn: { backgroundColor: 'rgba(15, 50, 56, 0.35)' },
  dotNow: { backgroundColor: color.action, width: 28 },
  pad: { paddingHorizontal: gutter },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
    marginBottom: 14,
    paddingHorizontal: 14,
    minHeight: 48,
    borderRadius: radius.pill,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
  },
  searchInput: { flex: 1, color: color.ink, fontFamily: font.text, fontSize: 16, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 10 },
  rowPressed: { opacity: 0.6 },
  soon: { flexDirection: 'row', gap: 8, marginTop: 16, alignItems: 'flex-start' },
  bankLine: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  kindGlyph: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.actionWash,
  },
  amount: { flexDirection: 'row', alignItems: 'baseline', marginTop: 22 },
  amountSmall: { fontFamily: font.display, fontSize: 22, marginRight: 4 },
  amountInt: { fontFamily: font.displayBold, fontSize: 52, lineHeight: 64, color: color.ink, letterSpacing: -1 },
  nick: {
    marginTop: 16,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
    color: color.ink,
    fontFamily: font.text,
    fontSize: 16,
  },
  chips: { flexDirection: 'row', gap: 8 },
  chip: {
    width: 48,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: color.lineStrong,
  },
  chipOn: { backgroundColor: color.action, borderColor: color.action },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: gutter - 6, marginTop: 16 },
  key: { width: '33.333%', height: 58, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  keyText: { fontFamily: font.display, fontSize: 26, color: color.ink },
  done: { flex: 1 },
  delta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 14,
    minHeight: 36,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: color.lineStrong,
  },
}));
