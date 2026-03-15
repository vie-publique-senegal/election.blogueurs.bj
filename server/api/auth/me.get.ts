export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const token = getCookie(event, "cms_token");

  if (!token) {
    throw createError({ statusCode: 401, message: "Non authentifié" });
  }

  const cmsUrl = config.cmsApiUrl || config.public.directusUrl;

  try {
    const res = await $fetch<any>(`${cmsUrl}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return { user: res?.data ?? null };
  } catch {
    deleteCookie(event, "cms_token", { path: "/" });
    throw createError({ statusCode: 401, message: "Session expirée" });
  }
});
