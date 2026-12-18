import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { Platform } from 'react-native';

import { INVEST_TAB_ENABLED } from '@/lib/features';
import { color, font } from '@/theme/tokens';

/**
 * Barra de abas nativa: UITabBar no iPhone, barra de navegação Material no Android (com a pílula amarela do guia).
 * No iPhone o fundo fica com o sistema: flutuante e translúcido (Liquid Glass) no iOS 26, material translúcido antes.
 */
export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Platform.OS === 'ios' ? undefined : color.surface}
      tintColor={color.ink}
      iconColor={{ default: color.ink2, selected: Platform.OS === 'ios' ? color.ink : color.onPuffer }}
      labelStyle={{
        default: { color: color.ink2, fontFamily: font.textMedium, fontSize: 13 },
        selected: { color: color.ink, fontFamily: font.textSemi, fontSize: 13 },
      }}
      indicatorColor={color.puffer}
      rippleColor={color.actionWash}
      badgeBackgroundColor={color.alert}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Início</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="contas">
        <NativeTabs.Trigger.Label>Contas</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'building.columns', selected: 'building.columns.fill' }}
          md="account_balance"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="extrato">
        <NativeTabs.Trigger.Label>Extrato</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'list.bullet.rectangle', selected: 'list.bullet.rectangle.fill' }}
          md="receipt_long"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="investir" hidden={!INVEST_TAB_ENABLED}>
        <NativeTabs.Trigger.Label>Investir</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.line.uptrend.xyaxis" md="trending_up" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
