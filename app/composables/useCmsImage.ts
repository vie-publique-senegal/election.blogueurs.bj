/**
 * Composable pour gérer les URLs d'images du CMS avec proxy
 * 
 * Au lieu d'utiliser directement : https://cms.example.com/assets/image.jpg
 * Utilisez : useCmsImage('image.jpg') qui retournera /api/cms-images/image.jpg
 * 
 * @param imagePath - Le chemin ou ID de l'image
 * @param quality - La qualité de l'image (optionnel, entre 1-100)
 */

export const useCmsImage = (imagePath: string | null | undefined, quality?: number | string): string => {
  if (!imagePath) {
    return '/images/placeholder.jpg'
  }
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath
  }
  if (imagePath.startsWith('/')) {
    return imagePath
  }
  let proxyUrl = `/cms/${imagePath}`
  if (quality) {
    proxyUrl += `?quality=${quality}`
  }

  return proxyUrl
}

/**
 * Composable pour obtenir l'URL complète d'une image du CMS (pour les meta tags)
 * 
 * @param imagePath - Le chemin ou ID de l'image
 * @param quality - La qualité de l'image (optionnel, entre 1-100)
 */
export const useCmsImageAbsolute = (imagePath: string | null | undefined, quality?: number | string): string => {
  const { siteUrl } = useSiteMetadata()
  const relativeUrl = useCmsImage(imagePath, quality)
  if (relativeUrl.startsWith('http://') || relativeUrl.startsWith('https://')) {
    return relativeUrl
  }
  return `${siteUrl}${relativeUrl}`
}