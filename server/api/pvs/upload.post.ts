import { createItem } from "@directus/sdk";
import { createDirectus, rest, staticToken } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const cmsUrl = config.cmsApiUrl || config.public.directusUrl;

  // Vérifier l'authentification via le cookie
  const token = getCookie(event, "cms_token");
  if (!token) {
    throw createError({ statusCode: 401, message: "Authentification requise" });
  }

  // Valider le token et créer le client Directus avec le token utilisateur
  // (user_created sera correctement attribué + permissions du rôle appliquées)
  let userClient: ReturnType<typeof createDirectus>;
  try {
    await $fetch(`${cmsUrl}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    userClient = createDirectus(cmsUrl).with(rest()).with(staticToken(token));
  } catch {
    deleteCookie(event, "cms_token", { path: "/" });
    throw createError({ statusCode: 401, message: "Session expirée, veuillez vous reconnecter" });
  }

  // Lire le formulaire multipart
  const form = await readMultipartFormData(event);
  if (!form) {
    throw createError({ statusCode: 400, message: "Formulaire invalide" });
  }

  const getField = (name: string) => form.find((f) => f.name === name);

  const titleField = getField("title");
  const fileField = getField("file");

  if (!titleField?.data || !fileField?.data) {
    throw createError({ statusCode: 400, message: "Titre et fichier sont requis" });
  }

  const title = titleField.data.toString("utf-8").trim();
  const description = getField("description")?.data?.toString("utf-8").trim() || undefined;
  const electionId = getField("election_id")?.data?.toString("utf-8").trim() || undefined;

  // 1. Upload le fichier avec le token utilisateur
  const fileFormData = new FormData();
  fileFormData.append(
    "file",
    new Blob([fileField.data], { type: fileField.type || "application/octet-stream" }),
    fileField.filename || "pv"
  );

  let fileId: string;
  try {
    const uploadRes = await $fetch<any>(`${cmsUrl}/files`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fileFormData,
    });
    fileId = uploadRes?.data?.id;
    if (!fileId) throw new Error();
  } catch {
    throw createError({ statusCode: 500, message: "L'upload du fichier a échoué. Vérifiez le format et la taille (max 20 Mo)." });
  }

  // 2. Créer le document avec le token utilisateur (user_created = observateur)
  let docId: string | number;
  try {
    const doc = await userClient.request(
      createItem("documents", {
        title,
        description,
        type: "pv",
        status: "draft",
        file: fileId,
        publish_date: new Date().toISOString().split("T")[0],
      })
    );
    docId = (doc as any).id;
  } catch {
    throw createError({ statusCode: 403, message: "Permissions insuffisantes pour créer le document. Contactez un administrateur." });
  }

  // 3. Lier à l'élection si fourni (non bloquant)
  if (electionId && docId) {
    await userClient.request(
      createItem("elections_documents", {
        elections_id: Number(electionId) || electionId,
        documents_id: docId,
      })
    ).catch(() => {});
  }

  return { success: true, document_id: docId };
});
