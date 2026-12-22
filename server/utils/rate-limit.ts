import type { H3Event } from "h3";

interface RateLimitOptions {
  /** Préfixe isolant les compteurs d'une route à l'autre */
  name: string;
  /** Nombre de requêtes acceptées par IP pendant la fenêtre */
  max: number;
  windowMs: number;
  /** Début du message affiché à l'utilisateur une fois la limite atteinte */
  message: string;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Compteurs en mémoire du processus : la lecture et l'incrément sont synchrones,
// donc une rafale de requêtes simultanées ne peut pas contourner la limite.
// Ils repartent de zéro au redémarrage et ne sont pas partagés entre instances.
const entries = new Map<string, RateLimitEntry>();
const PURGE_INTERVAL_MS = 60 * 1000;
let nextPurgeAt = 0;

/**
 * Limite le nombre de requêtes par IP. Lève une erreur 429 (avec l'en-tête
 * Retry-After) une fois la limite atteinte.
 */
export function enforceRateLimit(event: H3Event, { name, max, windowMs, message }: RateLimitOptions) {
  const now = Date.now();

  if (now >= nextPurgeAt) {
    for (const [key, entry] of entries) {
      if (entry.resetAt <= now) entries.delete(key);
    }
    nextPurgeAt = now + PURGE_INTERVAL_MS;
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";
  const key = `${name}:${ip}`;
  const entry = entries.get(key);

  if (!entry || entry.resetAt <= now) {
    entries.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (entry.count >= max) {
    const secondsLeft = Math.ceil((entry.resetAt - now) / 1000);
    const minutesLeft = Math.ceil(secondsLeft / 60);
    setResponseHeader(event, "Retry-After", secondsLeft);
    throw createError({
      statusCode: 429,
      message: `${message} Réessayez dans ${minutesLeft} minute${minutesLeft > 1 ? "s" : ""}.`,
    });
  }

  entry.count++;
}
