import { useEffect, useMemo } from 'react';

import { useStore } from '@/store/store';
import { buildAlerts } from './insights';
import { cancelDigest, scheduleDigest } from './notify';

/** Avisos do mês, recalculados quando os dados mudam. */
export function useAlerts() {
  const { state } = useStore();
  return useMemo(() => buildAlerts(state), [state]);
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
