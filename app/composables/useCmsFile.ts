/**
 * Composable pour gérer les URLs de fichiers du CMS avec proxy
 *
 * Au lieu d'utiliser directement : https://cms.example.com/assets/document.pdf
 * Utilisez : useCmsFile('document.pdf') qui retournera /api/cms-files/document.pdf
 *
 * @param filePath - Le chemin ou ID du fichier
 */

export const useCmsFile = (filePath: string | null | undefined): string => {
  if (!filePath) {
    return "";
  }
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }
  if (filePath.startsWith("/")) {
    return filePath;
  }
  return `/cms/${filePath}`;
};

/**
 * Composable pour obtenir l'URL complète d'un fichier du CMS (pour les meta tags)
 *
 * @param filePath - Le chemin ou ID du fichier
 */
export const useCmsFileAbsolute = (
  filePath: string | null | undefined,
): string => {
  const { siteUrl } = useSiteMetadata();
  const relativeUrl = useCmsFile(filePath);
  if (relativeUrl.startsWith("http://") || relativeUrl.startsWith("https://")) {
    return relativeUrl;
  }
  if (!relativeUrl) {
    return "";
  }
  return `${siteUrl}${relativeUrl}`;
};

/**
 * Fonction pour ouvrir un fichier CMS dans un nouvel onglet
 *
 * @param filePath - Le chemin ou ID du fichier
 * @param filename - Nom optionnel du fichier pour le titre de l'onglet
 */
export const openCmsFile = (
  filePath: string | null | undefined,
  filename?: string,
): void => {
  const fileUrl = useCmsFile(filePath);

  if (fileUrl) {
    const newWindow = window.open(fileUrl, "_blank");
    if (newWindow && filename) {
      newWindow.addEventListener("load", () => {
        if (newWindow.document) {
          newWindow.document.title = filename;
        }
      });
    }
  }
};

/**
 * Fonction pour télécharger un fichier CMS
 *
 * @param filePath - Le chemin ou ID du fichier
 * @param filename - Nom optionnel du fichier pour le téléchargement
 */
export const downloadCmsFile = (
  filePath: string | null | undefined,
  filename?: string,
): void => {
  const fileUrl = useCmsFile(filePath);

  if (fileUrl) {
    const link = document.createElement("a");
    link.href = fileUrl;
    link.download = filename || filePath?.split("/").pop() || "document";
    link.target = "_blank";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
