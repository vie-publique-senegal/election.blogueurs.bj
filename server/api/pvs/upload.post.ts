import { createItem } from "@directus/sdk";

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const cmsUrl = config.cmsApiUrl || config.public.directusUrl;

  // Vérifier l'authentification via le cookie
  const token = getCookie(event, "cms_token");
  if (!token) {
    throw createError({ statusCode: 401, message: "Authentification requise" });
  }

  // Valider le token
  try {
    await $fetch(`${cmsUrl}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  } catch {
    deleteCookie(event, "cms_token", { path: "/" });
    throw createError({ statusCode: 401, message: "Session expirée, veuillez vous reconnecter" });
  }

  // Lire le formulaire multipart
  const form = await readMultipartFormData(event);
  if (!form) {
    throw createError({ statusCode: 400, message: "Formulaire invalide" });
  }

  const getField = (name: string) =>
    form.find((f) => f.name === name);

  const titleField = getField("title");
  const fileField = getField("file");

  if (!titleField?.data || !fileField?.data) {
    throw createError({ statusCode: 400, message: "Titre et fichier sont requis" });
  }

  const title = titleField.data.toString("utf-8").trim();
  const descriptionField = getField("description");
  const description = descriptionField?.data?.toString("utf-8").trim() || undefined;
  const electionIdField = getField("election_id");
  const electionId = electionIdField?.data?.toString("utf-8").trim() || undefined;

  // 1. Upload le fichier vers Directus avec le token utilisateur
  const fileFormData = new FormData();
  const fileBlob = new Blob([fileField.data], {
    type: fileField.type || "application/octet-stream",
  });
  fileFormData.append("file", fileBlob, fileField.filename || "pv");

  let fileId: string;
  try {
    const uploadRes = await $fetch<any>(`${cmsUrl}/files`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: fileFormData,
    });
    fileId = uploadRes?.data?.id;
    if (!fileId) throw new Error("ID de fichier manquant dans la réponse");
  } catch {
    throw createError({ statusCode: 500, message: "L'upload du fichier a échoué. Vérifiez le format et la taille (max 20 Mo)." });
  }

  // 2. Créer le document avec type=pv et status=draft
  const directus = getCmsClient();
  let docId: string | number;
  try {
    const doc = await directus.request(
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
  } catch (err: any) {
    throw createError(
      safeErrorMessage(err, "Impossible de créer le document PV")
    );
  }

  // 3. Lier à l'élection si fourni
  if (electionId && docId) {
    try {
      await directus.request(
        createItem("elections_documents", {
          elections_id: Number(electionId) || electionId,
          documents_id: docId,
        })
      );
    } catch {
      // Non bloquant : le PV est créé même si la liaison échoue
    }
  }

  return { success: true, document_id: docId };
});
