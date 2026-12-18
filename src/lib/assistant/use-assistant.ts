import { useEffect, useMemo } from 'react';

import type { State } from '@/data/types';
import { useStore } from '@/store/store';
import { buildAlerts, type Alert } from './insights';
import { cancelDigest, scheduleDigest } from './notify';

/**
 * Último cálculo: o Início e a manutenção em segundo plano pedem os avisos dos
 * mesmos dados, e eles só mudam com os dados ou com o dia (todas as contas dos
 * avisos são por dia e por mês).
 */
let last: { state: State; day: string; alerts: Alert[] } | null = null;

function alertsOf(state: State) {
  const now = new Date();
  const day = now.toDateString();
  if (last && last.state === state && last.day === day) return last.alerts;
  const alerts = buildAlerts(state, now);
  last = { state, day, alerts };
  return alerts;
}

/** Avisos do mês, recalculados quando os dados mudam. */
export function useAlerts() {
  const { state } = useStore();
  return useMemo(() => alertsOf(state), [state]);
}

/**
 * Manutenção em segundo plano, só para contas reais: agenda o aviso por
 * notificação quando aparece algo novo e o cancela quando não há o que ver.
 */
export function useAssistantUpkeep(enabled: boolean) {
  const { state, dispatch } = useStore();
  const alerts = useAlerts();
  const { seen, notified } = state.assistant;
  const alertsOn = state.settings.alerts;

  useEffect(() => {
    if (!enabled) return;
    const unseen = alerts.filter((x) => !seen[x.id]);
    if (!alertsOn || unseen.length === 0) {
      cancelDigest().catch(() => {});
      return;
    }
    const fresh = unseen.filter((x) => !notified[x.id]);
    if (fresh.length === 0) return;
    const t = setTimeout(() => {
      scheduleDigest(unseen)
        .then((ok) => ok && dispatch({ type: 'alertsNotified', ids: fresh.map((x) => x.id) }))
        .catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, [enabled, alerts, seen, notified, alertsOn, dispatch]);
}
