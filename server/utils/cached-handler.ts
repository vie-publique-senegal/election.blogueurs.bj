import type { EventHandler, H3Event } from "h3";

interface CacheOpts {
  maxAge: number;
  staleMaxAge?: number;
  name: string;
  getKey?: (event: H3Event) => string | Promise<string>;
}

/**
 * En développement : handler direct sans cache (résultats toujours frais).
 * En production : cache Nitro SWR — maxAge définit la durée de fraîcheur,
 * staleMaxAge permet de servir le stale immédiatement pendant la revalidation
 * en arrière-plan (SWR = stale-while-revalidate).
 *
 * Usage : remplacer defineCachedEventHandler(handler, opts) par
 *         cachedHandler(handler, opts)
 */
export function cachedHandler(handler: EventHandler, opts: CacheOpts) {
  if (process.dev) {
    return defineEventHandler(handler);
  }
  return defineCachedEventHandler(handler, opts);
}
