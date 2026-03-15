import { createItem, readItems, uploadFiles } from "@directus/sdk";
import { createDirectus, rest, staticToken } from "@directus/sdk";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const cmsUrl = config.cmsApiUrl || config.public.directusUrl;

  // Vérifier l'authentification via le cookie
  const token = getCookie(event, "cms_token");
  if (!token) {
    throw createError({ statusCode: 401, message: "Authentification requise" });
  }

  // Valider le token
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

  // Vérifier qu'une élection active existe (feature toggle)
  const adminDirectus = getCmsClient();
  const activeElections = await adminDirectus.request(
    readItems("elections", {
      fields: ["id", "name"],
      filter: { pv_upload_active: { _eq: true } },
      limit: 1,
    })
  ).catch(() => []);

  const activeElection = (activeElections as any[])[0];
  if (!activeElection) {
    throw createError({ statusCode: 403, message: "L'upload de PVs n'est pas activé pour le moment." });
  }

  // Lire le formulaire multipart
  const form = await readMultipartFormData(event);
  if (!form) {
    throw createError({ statusCode: 400, message: "Formulaire invalide" });
  }

  const getField = (name: string) => form.find((f) => f.name === name);

  const fileField = getField("file");
  const tourField = getField("tour");
  const departmentField = getField("department");
  const municipalityField = getField("municipality");
  const bureauField = getField("bureau");

  if (!fileField?.data) {
    throw createError({ statusCode: 400, message: "Le fichier est requis" });
  }

  const tour = tourField?.data?.toString("utf-8").trim();
  const department = departmentField?.data?.toString("utf-8").trim();
  const municipality = municipalityField?.data?.toString("utf-8").trim();
  const bureau = bureauField?.data?.toString("utf-8").trim();

  if (!tour || !department || !municipality || !bureau) {
    throw createError({ statusCode: 400, message: "Tour, département, commune et bureau sont requis" });
  }

  // Valider le type d'image
  const mimeType = fileField.type || "";
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    throw createError({ statusCode: 400, message: "Seules les images JPG, PNG et WEBP sont acceptées" });
  }

  // 1. Upload l'image avec le token utilisateur (SDK Directus, gestion multipart correcte)
  const fileFormData = new FormData();
  fileFormData.append(
    "file",
    new File([fileField.data], fileField.filename || "pv.jpg", { type: mimeType }),
  );

  let imageId: string;
  try {
    const uploaded = await userClient.request(uploadFiles(fileFormData));
    // uploadFiles peut retourner un objet ou un tableau selon la version du SDK
    const fileObj = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    imageId = (fileObj as any)?.id ?? (fileObj as any)?.data?.id;
    if (!imageId) throw new Error("Directus n'a pas retourné d'ID de fichier");
  } catch (err: any) {
    const directusMsg = err?.errors?.[0]?.message || err?.message || String(err);
    console.error("[pvs/upload] Erreur upload fichier Directus:", directusMsg);
    const statusCode = err?.response?.status === 403 ? 403 : 500;
    const userMsg = statusCode === 403
      ? "Permissions insuffisantes pour uploader le fichier. Vérifiez le rôle Directus (directus_files.create)."
      : "L'upload de l'image a échoué. Vérifiez le format et la taille (max 20 Mo).";
    throw createError({ statusCode, message: userMsg });
  }

  // 2. Créer l'enregistrement election_pvs avec le token utilisateur
  try {
    const pv = await userClient.request(
      createItem("election_pvs", {
        election: activeElection.id,
        tour,
        department,
        municipality,
        bureau,
        image: imageId,
        status: "draft",
      })
    );
    return { success: true, pv_id: (pv as any).id };
  } catch {
    throw createError({ statusCode: 403, message: "Permissions insuffisantes pour soumettre le PV. Contactez un administrateur." });
  }
});
