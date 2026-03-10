import type { EventHandler, H3Event } from "h3";

interface CacheOpts {
  maxAge: number;
  name: string;
  getKey?: (event: H3Event) => string | Promise<string>;
}

/**
 * En développement : handler direct sans cache (résultats toujours frais).
 * En production : cache Nitro interne avec le TTL configuré par route.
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
