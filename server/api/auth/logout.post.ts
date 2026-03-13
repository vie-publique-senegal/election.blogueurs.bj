export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const token = getCookie(event, "cms_token");

  if (token) {
    const cmsUrl = config.cmsApiUrl || config.public.directusUrl;
    // Tenter de déconnecter côté Directus (best-effort)
    await $fetch(`${cmsUrl}/auth/logout`, {
      method: "POST",
      body: { refresh_token: token },
    }).catch(() => {});
  }

  deleteCookie(event, "cms_token", { path: "/" });
  return { success: true };
});
