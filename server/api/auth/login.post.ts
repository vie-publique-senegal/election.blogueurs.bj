const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

interface RateEntry {
  count: number;
  resetAt: number;
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);

  const { email, password } = body || {};

  if (!email || !password) {
    throw createError({ statusCode: 400, message: "Email et mot de passe requis" });
  }

  // --- Rate limiting par IP ---
  const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown";
  const storage = useStorage("cache");
  const rateKey = `login_rate:${ip}`;

  const entry = await storage.getItem<RateEntry>(rateKey);
  const now = Date.now();

  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    const minutesLeft = Math.ceil((entry.resetAt - now) / 60000);
    throw createError({
      statusCode: 429,
      message: `Trop de tentatives échouées. Réessayez dans ${minutesLeft} minute${minutesLeft > 1 ? "s" : ""}.`,
    });
  }

  // --- Tentative de connexion ---
  const cmsUrl = config.cmsApiUrl || config.public.directusUrl;

  try {
    const res = await $fetch<any>(`${cmsUrl}/auth/login`, {
      method: "POST",
      body: { email, password },
    });

    const accessToken = res?.data?.access_token;
    if (!accessToken) throw new Error("no token");

    // Succès : réinitialiser le compteur
    await storage.removeItem(rateKey);

    setCookie(event, "cms_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60,
      path: "/",
    });

    const userRes = await $fetch<any>(`${cmsUrl}/users/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return { user: userRes?.data ?? null };
  } catch {
    // Échec : incrémenter le compteur
    const currentCount = entry && entry.resetAt > now ? entry.count : 0;
    const newCount = currentCount + 1;
    const resetAt = entry && entry.resetAt > now ? entry.resetAt : now + LOCKOUT_MS;

    await storage.setItem(rateKey, { count: newCount, resetAt } satisfies RateEntry);

    const remaining = MAX_ATTEMPTS - newCount;
    if (remaining <= 0) {
      throw createError({
        statusCode: 429,
        message: "Trop de tentatives échouées. Compte bloqué 15 minutes.",
      });
    }

    throw createError({
      statusCode: 401,
      message: remaining === 1
        ? "Email ou mot de passe incorrect. Dernière tentative avant blocage."
        : `Email ou mot de passe incorrect. ${remaining} tentatives restantes.`,
    });
  }
});
