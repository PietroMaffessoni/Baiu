import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, RefreshControl, ScrollView, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BaiuSays } from '@/components/baiu-says';
import { Baiu } from '@/components/baiu/baiu';
import { BankMark } from '@/components/bank-mark';
import { Button, IconButton } from '@/components/button';
import { DayBars } from '@/components/day-bars';
import { EmptyPlate } from '@/components/form';
import { Icon } from '@/components/icon';
import { DemoNote, Plate, Rule, Section, StageScreen } from '@/components/layout';
import { Mark } from '@/components/mark';
import { PressableScale } from '@/components/pressable-scale';
import { BigMoney, Money } from '@/components/money';
import { Seal } from '@/components/seal';
import { TxRow } from '@/components/tx-row';
import { bankById, KIND_LABEL } from '@/data/banks';
import type { Account } from '@/data/types';
import { useAlerts } from '@/lib/assistant/use-assistant';
import { useBank, useBankStatus } from '@/lib/bank/use-bank';
import { dueItems, dueLabel } from '@/lib/bills';
import { greeting, longToday } from '@/lib/dates';
import { accountTotal } from '@/lib/ledger';
import { brl, HIDDEN } from '@/lib/money';
import { sealsFor } from '@/lib/seals';
import { trialDaysLeft } from '@/lib/subscription/status';
import { useSubscriptionState } from '@/lib/subscription/use-subscription';
import { dailySpending, last30, sortedTxs } from '@/lib/summary';
import { useAuth } from '@/store/auth';
import { useAccountsById, useFolego, useStore } from '@/store/store';
import { depth } from '@/theme/motion';
import { T } from '@/theme/text';
import { color, font, gutter, radius, themed } from '@/theme/tokens';

export default function Home() {
  const { state, dispatch } = useStore();
  const folego = useFolego();
  const accountsById = useAccountsById();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const s = folego.summary;
  const bars = useMemo(() => dailySpending(state, last30()), [state]);
  const recent = useMemo(() => sortedTxs(state).slice(0, 4), [state]);
  const dues = useMemo(() => dueItems(state).slice(0, 3), [state]);
  const allSeals = useMemo(() => sealsFor(state), [state]);
  const earned = allSeals.filter((x) => x.earned);
  const seals = earned.length > 0 ? earned.slice(-3).reverse() : allSeals.slice(0, 3);

  const { profile } = useAuth();
  const alerts = useAlerts();
  const unseen = alerts.filter((a) => !state.assistant.seen[a.id]);
  const { syncNow } = useBank();
  const bankStatus = useBankStatus();
  const linked = state.bank.items.length > 0;
  const toReview = state.txs.filter((t) => t.review).length;
  const sub = useSubscriptionState();
  const trialLeft = sub.ent ? trialDaysLeft(sub.ent) : null;
  const broken = state.bank.items.filter((i) => i.status === 'reconectar');

  const fishW = Math.min(210, Math.round(width * 0.54));
  const hide = state.settings.hideValues;
  const hasAccounts = state.accounts.length > 0;

  const card = state.accounts.find((a) => a.kind === 'cartao' && a.balance > 0);
  const subline = [
    s.investido > 0 ? `${hide ? HIDDEN : brl(s.investido)} investidos` : null,
    card ? `fatura ${hide ? HIDDEN : brl(s.fatura)} vence dia ${card.dueDay}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const topActions = (
    <>
      <IconButton
        icon="plus"
        variant="glass"
        label="Registrar movimento"
        onPress={() => router.push(hasAccounts ? '/movimento/novo' : '/nova-conta')}
      />
      <IconButton
        icon={hide ? 'eyeOff' : 'eye'}
        variant="glass"
        label={hide ? 'Mostrar valores' : 'Ocultar valores'}
        onPress={() => dispatch({ type: 'setSetting', key: 'hideValues', value: !hide })}
      />
      <IconButton icon="settings" variant="glass" label="Ajustes" onPress={() => router.push('/ajustes')} />
    </>
  );

  const stage = (
    <>
      {/* topo: saudação e ações */}
      <View style={styles.topbar}>
        <View style={{ flexShrink: 1 }}>
          <T variant="title3" tone="onDeep">
            {greeting()}
          </T>
          <T variant="caption" tone="onDeep2">
            {longToday()}
          </T>
        </View>
        <View style={styles.topActions}>{topActions}</View>
      </View>

      {/* saldo: rótulo, número grande e o resto numa linha */}
      <View style={styles.balance}>
        <T variant="callout" tone="onDeep2" style={{ fontFamily: font.textMedium }}>
          Saldo nas contas
        </T>
        <BigMoney value={s.saldo} size={Math.min(46, width * 0.12)} onDeep />
        {subline ? (
          <T variant="caption" tone="onDeep2" tabular align="center" style={{ marginTop: 2 }}>
            {subline}
          </T>
        ) : null}
      </View>

      {/* o Baiu, com o fôlego na barriga e um halo fraco onde ele está */}
      <View style={styles.stageFish}>
        <Halo size={Math.round(fishW * 1.3)} />
        <Baiu score={folego.score} width={fishW} interactive showScore onDeep />
        <View style={styles.moodRow}>
          <T variant="title2" tone="onDeep" align="center">
            {folego.mood.line}
          </T>
          <Link href="/folego" asChild>
            <PressableScale
              kind="button"
              style={styles.folegoChip}
              accessibilityRole="button"
              accessibilityLabel={`Fôlego ${folego.score} de 100. Ver por quê.`}>
              <T variant="calloutStrong" tone="onDeep" tabular>
                Fôlego {folego.score}
              </T>
              <Icon name="chevron" size={12} tint={color.onDeep} weight="semibold" />
            </PressableScale>
          </Link>
        </View>
      </View>
    </>
  );

  return (
    <StageScreen
      stage={stage}
      compactTitle={hide ? HIDDEN : brl(s.saldo)}
      refreshControl={
        linked ? (
          <RefreshControl
            refreshing={bankStatus.running}
            onRefresh={() => void syncNow()}
            tintColor={color.onDeep}
            progressViewOffset={insets.top}
          />
        ) : undefined
      }>
      {/* o Baiu fala: o que notou nos gastos ou o convite para conversar */}
      <BaiuSays
        inSheet
        alerts={unseen}
        greeted={state.assistant.greeted}
        firstName={profile?.fullName.split(' ')[0]}
        hide={hide}
        onOpen={() => router.push('/baiu')}
        onDismiss={(ids) => dispatch({ type: 'alertsSeen', ids })}
      />

      {/* bancos: reconectar, conferir ou conectar o primeiro */}
      {broken.length > 0 ? (
        <Notice
          icon="warning"
          tone="alert"
          title={`${broken[0].name} precisa reconectar`}
          text="A autorização venceu ou o banco pediu uma confirmação. Sem isso, os movimentos novos não chegam."
          onPress={() => router.push('/bancos')}
        />
      ) : null}
      {sub.ent?.status === 'pagamento' ? (
        <Notice
          icon="warning"
          tone="alert"
          title="Problema no pagamento da assinatura"
          text="A loja não conseguiu cobrar. Atualize a forma de pagamento para não perder o acesso."
          onPress={() => router.push('/assinatura')}
        />
      ) : trialLeft !== null && trialLeft <= 3 ? (
        <Notice
          icon="warning"
          tone="action"
          title={trialLeft <= 1 ? 'Sua semana grátis acaba amanhã' : `Sua semana grátis acaba em ${trialLeft} dias`}
          text="Depois, a assinatura começa a ser cobrada. Toque para ver os detalhes ou cancelar."
          onPress={() => router.push('/assinatura')}
        />
      ) : null}
      {toReview > 0 ? (
        <Notice
          icon="check"
          tone="action"
          title={toReview === 1 ? 'Confira 1 movimento' : `Confira ${toReview} movimentos`}
          text="O Baiu não teve certeza da categoria. Um toque resolve, e ele aprende."
          onPress={() => router.push('/revisar')}
        />
      ) : null}
      {!linked && !state.demo ? (
        <Notice
          icon="bank"
          tone="action"
          title="Conecte seu banco"
          text="Pelo Open Finance, cada entrada e saída aparece aqui sozinha, já com categoria."
          onPress={() => router.push('/conectar')}
        />
      ) : null}

      {/* próximo hábito */}
      <PressableScale
        kind="plate"
        onPress={() => router.push(hasAccounts ? '/folego' : '/nova-conta')}
        style={styles.habit}
        accessibilityRole="button">
        <View style={[styles.habitGlyph, { backgroundColor: color.puffer }]}>
          <Icon name="bolt" size={16} tint={color.onPuffer} weight="semibold" />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="captionStrong" tone="action">
            Próximo passo
          </T>
          <T variant="callout">{hide ? folego.habit.text.replace(/R\$\s?[\d.,]+/g, 'um valor') : folego.habit.text}</T>
        </View>
        <Icon name="chevron" size={13} tint={color.ink3} weight="semibold" />
      </PressableScale>

      {/* contas */}
      <Section title="Contas" link={hasAccounts ? '/contas' : undefined} linkLabel="Ver todas" bleed>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.strip}>
          {state.accounts.map((a) => (
            <AccountPlate key={a.id} account={a} total={accountTotal(a, state.holdings)} />
          ))}
          <Pressable
            onPress={() => router.push('/nova-conta')}
            style={({ pressed }) => [styles.addPlate, pressed && { backgroundColor: color.surface }]}
            accessibilityRole="button">
            <View style={styles.addCircle}>
              <Icon name="plus" size={18} tint={color.action} weight="semibold" />
            </View>
            <T variant="calloutStrong" tone="action">
              Adicionar conta
            </T>
          </Pressable>
        </ScrollView>
      </Section>

      {/* vencimentos */}
      {hasAccounts && (
        <Section title="Vencimentos" link="/vencimentos" linkLabel={dues.length ? 'Ver todos' : 'Abrir'}>
          {dues.length === 0 ? (
            <EmptyPlate text="Cadastre boletos e contas fixas para o Baiu avisar antes do vencimento.">
              <Button
                label="Adicionar vencimento"
                kind="secondary"
                icon="plus"
                onPress={() => router.push('/vencimento/novo')}
              />
            </EmptyPlate>
          ) : (
            <Plate style={{ paddingHorizontal: 14 }}>
              {dues.map((d, i) => (
                <View key={d.key}>
                  {i > 0 && <Rule inset={36} />}
                  <Pressable
                    style={({ pressed }) => [styles.dueRow, pressed && { opacity: 0.6 }]}
                    accessibilityRole="button"
                    onPress={() =>
                      d.billId
                        ? router.push({ pathname: '/vencimento/[id]', params: { id: d.billId } })
                        : router.push({ pathname: '/conta/[id]', params: { id: d.accountId! } })
                    }>
                    <Mark state={d.overdue ? 'riscada' : 'vazia'} />
                    <View style={{ flex: 1 }}>
                      <T variant="calloutStrong" numberOfLines={1}>
                        {d.title}
                      </T>
                      <T variant="caption" tone={d.overdue ? 'alert' : 'ink3'}>
                        {dueLabel(d.due)}
                      </T>
                    </View>
                    <Money value={-d.amount} variant="calloutStrong" />
                  </Pressable>
                </View>
              ))}
            </Plate>
          )}
        </Section>
      )}

      {/* mês */}
      <Section title="Últimos 30 dias" link="/extrato" linkLabel="Extrato">
        <View style={styles.flowRow}>
          <Flow label="Entrou" value={s.entradas} tone="positive" />
          <Flow label="Saiu" value={-s.gastos} tone="ink2" />
          <Flow label="Guardou" value={s.aportes + s.guardado} tone="ink" />
        </View>
        <View style={{ marginTop: 18 }}>
          <DayBars bars={bars} />
        </View>
      </Section>

      {/* movimentos */}
      <Section title="Movimentos" link={recent.length ? '/extrato' : undefined} linkLabel="Ver extrato">
        {recent.length === 0 ? (
          <EmptyPlate
            text={
              hasAccounts
                ? 'Nenhum movimento ainda. Registre o que entrou e o que saiu para o Baiu medir seu mês.'
                : 'Cadastre suas contas primeiro. Depois, cada entrada e cada gasto aparecem aqui.'
            }
          />
        ) : (
          <Plate style={{ paddingHorizontal: 14 }}>
            {recent.map((tx, i) => (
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
        )}
      </Section>

      {/* selos */}
      <Section title="Selos" link="/selos" linkLabel="Ver todos">
        <Plate style={styles.sealRow}>
          {seals.map((x, i) => (
            <View key={x.id} style={styles.sealCell}>
              <Seal lines={x.lines} date={x.date} earned={x.earned} size={92} ground={color.surface} seed={i + 3} />
            </View>
          ))}
        </Plate>
        {earned.length === 0 && (
          <T variant="caption" tone="ink3" style={{ marginTop: 10 }}>
            Cada hábito que cuida do seu dinheiro vira um carimbo. O primeiro vem com a primeira conta.
          </T>
        )}
      </Section>

      {state.demo && <DemoNote />}
    </StageScreen>
  );
}

/** Brilho fraco do baiacu atrás do mascote: o único brilho do palco. */
function Halo({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} style={[styles.halo, { marginLeft: -size / 2, top: -size * 0.12 }]} pointerEvents="none">
      <Defs>
        <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color.puffer} stopOpacity={0.22} />
          <Stop offset="1" stopColor={color.puffer} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#halo)" />
    </Svg>
  );
}

function Notice({
  icon,
  tone,
  title,
  text,
  onPress,
}: {
  icon: 'warning' | 'check' | 'bank';
  tone: 'action' | 'alert';
  title: string;
  text: string;
  onPress: () => void;
}) {
  return (
    <PressableScale
      kind="plate"
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[styles.habit, { marginTop: 14 }]}>
      <View style={[styles.habitGlyph, { backgroundColor: tone === 'action' ? color.actionWash : color.alertWash }]}>
        <Icon name={icon} size={16} tint={color[tone]} weight="semibold" />
      </View>
      <View style={{ flex: 1 }}>
        <T variant="calloutStrong">{title}</T>
        <T variant="caption" tone="ink2">
          {text}
        </T>
      </View>
      <Icon name="chevron" size={13} tint={color.ink3} weight="semibold" />
    </PressableScale>
  );
}

function AccountPlate({ account, total }: { account: Account; total: number }) {
  const bank = bankById(account.bankId);
  const card = account.kind === 'cartao';
  return (
    <PressableScale
      kind="plate"
      onPress={() => router.push({ pathname: '/conta/[id]', params: { id: account.id } })}
      style={styles.accPlate}
      accessibilityRole="button"
      accessibilityLabel={`${account.nickname ?? bank.name}, ${KIND_LABEL[account.kind]}`}>
      <BankMark bankId={account.bankId} size={34} />
      <View style={{ marginTop: 14 }}>
        <T variant="captionStrong" numberOfLines={1}>
          {account.nickname ?? bank.name}
        </T>
        <T variant="micro" tone="ink3" numberOfLines={1}>
          {card ? `Fatura · vence dia ${account.dueDay}` : account.nickname ? bank.name : KIND_LABEL[account.kind]}
        </T>
      </View>
      <View style={{ marginTop: 8 }}>
        <Money value={card ? -account.balance : total} variant="bodyStrong" />
      </View>
    </PressableScale>
  );
}

function Flow({ label, value, tone }: { label: string; value: number; tone: 'positive' | 'ink' | 'ink2' }) {
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.flowLabel}>
        <View style={[styles.flowDot, { backgroundColor: color[tone] }]} />
        <T variant="caption" tone="ink2">
          {label}
        </T>
      </View>
      <Money value={value} variant="bodyStrong" />
    </View>
  );
}

const styles = themed(() => ({
  topbar: {
    paddingLeft: gutter,
    paddingRight: gutter - 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topActions: { flexDirection: 'row', gap: 8 },
  balance: { alignItems: 'center', paddingHorizontal: gutter, marginTop: 22 },
  stageFish: { alignItems: 'center', paddingHorizontal: gutter, marginTop: 14, paddingBottom: 26 },
  halo: { position: 'absolute', left: '50%' },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 10,
    rowGap: 8,
    marginTop: 8,
  },
  folegoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 12,
    paddingRight: 9,
    minHeight: 32,
    borderRadius: radius.pill,
    backgroundColor: color.onStageGlass,
  },
  habit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: gutter,
    marginTop: 26,
    padding: 14,
    borderRadius: radius.plate,
    borderCurve: 'continuous',
    backgroundColor: color.surface,
    ...depth.plate(),
  },
  habitGlyph: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: color.action,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strip: { paddingHorizontal: gutter, gap: 12, paddingBottom: 14, paddingTop: 2 },
  accPlate: {
    width: 150,
    padding: 14,
    borderRadius: radius.plate,
    borderCurve: 'continuous',
    backgroundColor: color.surface,
    ...depth.plate(),
  },
  addPlate: {
    width: 150,
    minHeight: 132,
    padding: 14,
    borderRadius: radius.plate,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: color.lineStrong,
    justifyContent: 'space-between',
  },
  addCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.actionWash,
  },
  dueRow: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingVertical: 10 },
  flowRow: { flexDirection: 'row', gap: 12 },
  flowLabel: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  flowDot: { width: 7, height: 7, borderRadius: 4 },
  sealRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 18 },
  sealCell: { alignItems: 'center' },
}));
