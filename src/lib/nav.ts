import { router, type Href } from 'expo-router';

/** Fecha um modal ou folha. Sem tela anterior (link direto), vai para `fallback`, o início por padrão. */
export function close(fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
