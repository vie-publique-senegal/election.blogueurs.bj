/**
 * Extrait un message d'erreur sûr pour le client.
 * En production, les détails techniques du CMS ne sont jamais exposés.
 */
export function safeErrorMessage(
  error: any,
  fallback: string
): { statusCode: number; message: string } {
  const statusCode =
    error.statusCode ?? error.errors?.[0]?.extensions?.code ?? 500;

  if (process.dev) {
    return {
      statusCode,
      message: error.errors?.[0]?.message || error.message || fallback,
    };
  }

  return { statusCode, message: fallback };
}
