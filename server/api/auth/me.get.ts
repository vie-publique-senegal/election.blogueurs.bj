import { createDirectus, readMe, rest, staticToken } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const token = getCookie(event, "cms_token");

  if (!token) {
    throw createError({ statusCode: 401, message: "Non authentifié" });
  }

  try {
    const client = createDirectus(config.cmsApiUrl)
      .with(rest())
      .with(staticToken(token));

    const user = await client.request(readMe());

    return { user };
  } catch {
    deleteCookie(event, "cms_token", { path: "/" });
    throw createError({ statusCode: 401, message: "Session expirée" });
  }
});
