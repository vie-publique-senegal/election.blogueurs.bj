import { createDirectus, rest, staticToken } from "@directus/sdk";
import type { DirectusClient, RestClient } from "@directus/sdk";

let cmsClient: DirectusClient<any> & RestClient<any>;

export const getCmsClient = () => {
  const config = useRuntimeConfig();

  if (!cmsClient) {
    const url = config.cmsApiUrl || config.public.directusUrl;
    const token = config.cmsApiKey;

    if (!url) {
      throw new Error("CMS API URL is not defined in runtime config");
    }

    cmsClient = createDirectus(url)
      .with(rest())
      .with(staticToken(token));
  }

  return cmsClient;
};
