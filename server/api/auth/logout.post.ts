import { authentication, createDirectus, rest } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const refreshToken = getCookie(event, "cms_refresh_token");

  if (refreshToken) {
    const cmsUrl = config.cmsApiUrl;

    try {
      const client = createDirectus(cmsUrl)
        .with(authentication("json", { autoRefresh: false }))
        .with(rest());

      await client.logout({ refresh_token: refreshToken, mode: "json" });
    } catch {
      // Ignorer les erreurs de logout (ex: token déjà révoqué)
    }
  }

  deleteCookie(event, "cms_token", { path: "/" });
  deleteCookie(event, "cms_refresh_token", { path: "/" });

  return { success: true };
});
