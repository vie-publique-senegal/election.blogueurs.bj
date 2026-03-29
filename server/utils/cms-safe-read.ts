import { readItems } from "@directus/sdk";

type DirectusCollection = string;
type DirectusFields = string[];

interface SafeReadOptions {
  /** Champs toujours demandés, quelles que soient les capacités de l'environnement. */
  fields: DirectusFields;
  /**
   * Champs optionnels (ex: champs récents pas encore déployés sur tous les envs).
   * Ajoutés à la requête principale ; si Directus rejette la requête (champ inconnu),
   * la requête est rejouée sans ces champs — les données de base restent disponibles.
   */
  optionalFields?: DirectusFields;
  filter?: Record<string, any>;
  sort?: DirectusFields;
  limit?: number;
  offset?: number;
  [key: string]: any;
}

/**
 * Lit des items Directus avec un fallback automatique si certains champs
 * ne sont pas encore disponibles sur l'environnement cible.
 *
 * Utilisation :
 * ```ts
 * const data = await safeReadItems("ma_collection", {
 *   fields: ["id", "name"],          // toujours requis
 *   optionalFields: ["new_field"],    // ignorés si non disponibles
 *   filter: { status: { _eq: "published" } },
 * });
 * ```
 */
export async function safeReadItems(collection: DirectusCollection, options: SafeReadOptions) {
  const { optionalFields = [], fields, ...queryParams } = options;
  const directus = getCmsClient();

  const buildRequest = (f: DirectusFields) =>
    readItems(collection as any, { fields: f as any, ...queryParams });

  if (optionalFields.length === 0) {
    return directus.request(buildRequest(fields));
  }

  try {
    return await directus.request(buildRequest([...optionalFields, ...fields]));
  } catch {
    // Fallback : les champs optionnels ne sont pas disponibles sur cet environnement
    return directus.request(buildRequest(fields));
  }
}
