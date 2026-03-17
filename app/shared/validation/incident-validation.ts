/**
 * Règles de validation partagées entre client et serveur
 * pour les signalements d'incidents
 */

// Enums strictes
export const INCIDENT_TYPES = {
  DEPOUILLEMENT: "depouillement",
  MATERIEL: "materiel",
  SECURITE: "securite",
  PROCESSUS: "processus",
  DOCUMENTATION: "documentation",
  AUTRE: "autre",
} as const;

export const INCIDENT_SEVERITIES = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export const SCOPE_LEVELS = {
  BUREAU: "bureau",
  MUNICIPALITY: "municipality",
  DEPARTMENT: "department",
} as const;

export const REPORTER_TYPES = {
  ANONYMOUS: "anonymous",
  SIGNED: "signed",
} as const;

// Types dérivés
export type IncidentType = (typeof INCIDENT_TYPES)[keyof typeof INCIDENT_TYPES];
export type IncidentSeverity = (typeof INCIDENT_SEVERITIES)[keyof typeof INCIDENT_SEVERITIES];
export type ScopeLevel = (typeof SCOPE_LEVELS)[keyof typeof SCOPE_LEVELS];
export type ReporterType = (typeof REPORTER_TYPES)[keyof typeof REPORTER_TYPES];

// Limites
export const VALIDATION_LIMITS = {
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 2000,
  REPORTER_NAME_MIN: 2,
  REPORTER_NAME_MAX: 100,
  BUREAU_MIN: 1,
  BUREAU_MAX: 50,
  PHONE_MIN: 8,
  PHONE_MAX: 15,
  FILE_MAX_SIZE: 20 * 1024 * 1024, // 20 MB
  ALLOWED_FILE_TYPES: ["image/jpeg", "image/png", "image/webp"],
} as const;

// Regex patterns
export const VALIDATION_PATTERNS = {
  // Email: RFC 5322 simplifié
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,

  // Téléphone béninois: +229 XXXXXXXX ou 00229 XXXXXXXX ou direct XXXXXXXX
  PHONE_BENIN: /^(\+229|00229)?[0-9]{8}$/,

  // Bureau: format alphanumérique (ex: "BV-001", "123", "A12")
  BUREAU: /^[A-Z0-9-]+$/i,
} as const;

// Messages d'erreur standard
export const ERROR_MESSAGES = {
  REQUIRED: (field: string) => `Le champ "${field}" est requis`,
  MIN_LENGTH: (field: string, min: number) => `"${field}" doit contenir au moins ${min} caractères`,
  MAX_LENGTH: (field: string, max: number) => `"${field}" ne peut pas dépasser ${max} caractères`,
  INVALID_FORMAT: (field: string) => `Le format de "${field}" est invalide`,
  INVALID_ENUM: (field: string, values: string[]) => `"${field}" doit être l'un de: ${values.join(", ")}`,
  FILE_TOO_LARGE: (maxMB: number) => `Le fichier est trop volumineux (max ${maxMB} Mo)`,
  FILE_INVALID_TYPE: "Seules les images JPG, PNG et WEBP sont acceptées",
  INVALID_EMAIL: "Adresse email invalide",
  INVALID_PHONE: "Numéro de téléphone invalide (format: +229XXXXXXXX ou XXXXXXXX)",
  MUNICIPALITY_REQUIRED: "La commune est requise pour ce niveau",
  BUREAU_REQUIRED: "Le numéro de bureau est requis pour ce niveau",
  REPORTER_NAME_REQUIRED: "Le nom est requis pour un signalement signé",
} as const;

/**
 * Valide un type d'incident
 */
export function isValidIncidentType(value: any): value is IncidentType {
  return Object.values(INCIDENT_TYPES).includes(value);
}

/**
 * Valide une sévérité
 */
export function isValidSeverity(value: any): value is IncidentSeverity {
  return Object.values(INCIDENT_SEVERITIES).includes(value);
}

/**
 * Valide un niveau de scope
 */
export function isValidScopeLevel(value: any): value is ScopeLevel {
  return Object.values(SCOPE_LEVELS).includes(value);
}

/**
 * Valide un type de reporter
 */
export function isValidReporterType(value: any): value is ReporterType {
  return Object.values(REPORTER_TYPES).includes(value);
}

/**
 * Valide un email
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== "string") return false;
  return VALIDATION_PATTERNS.EMAIL.test(email.trim());
}

/**
 * Valide un téléphone béninois
 */
export function isValidPhoneBenin(phone: string): boolean {
  if (!phone || typeof phone !== "string") return false;
  return VALIDATION_PATTERNS.PHONE_BENIN.test(phone.replace(/\s/g, "")); // Enlever les espaces
}

/**
 * Valide un numéro de bureau
 */
export function isValidBureau(bureau: string): boolean {
  if (!bureau || typeof bureau !== "string") return false;
  const trimmed = bureau.trim();
  return (
    trimmed.length >= VALIDATION_LIMITS.BUREAU_MIN &&
    trimmed.length <= VALIDATION_LIMITS.BUREAU_MAX &&
    VALIDATION_PATTERNS.BUREAU.test(trimmed)
  );
}

/**
 * Valide une description
 */
export function isValidDescription(description: string): { valid: boolean; error?: string } {
  if (!description || typeof description !== "string") {
    return { valid: false, error: ERROR_MESSAGES.REQUIRED("description") };
  }

  const trimmed = description.trim();

  if (trimmed.length < VALIDATION_LIMITS.DESCRIPTION_MIN) {
    return {
      valid: false,
      error: ERROR_MESSAGES.MIN_LENGTH("description", VALIDATION_LIMITS.DESCRIPTION_MIN),
    };
  }

  if (trimmed.length > VALIDATION_LIMITS.DESCRIPTION_MAX) {
    return {
      valid: false,
      error: ERROR_MESSAGES.MAX_LENGTH("description", VALIDATION_LIMITS.DESCRIPTION_MAX),
    };
  }

  return { valid: true };
}

/**
 * Valide un nom de reporter
 */
export function isValidReporterName(name: string): { valid: boolean; error?: string } {
  if (!name || typeof name !== "string") {
    return { valid: false, error: ERROR_MESSAGES.REQUIRED("nom") };
  }

  const trimmed = name.trim();

  if (trimmed.length < VALIDATION_LIMITS.REPORTER_NAME_MIN) {
    return {
      valid: false,
      error: ERROR_MESSAGES.MIN_LENGTH("nom", VALIDATION_LIMITS.REPORTER_NAME_MIN),
    };
  }

  if (trimmed.length > VALIDATION_LIMITS.REPORTER_NAME_MAX) {
    return {
      valid: false,
      error: ERROR_MESSAGES.MAX_LENGTH("nom", VALIDATION_LIMITS.REPORTER_NAME_MAX),
    };
  }

  return { valid: true };
}

/**
 * Valide un fichier
 */
export function isValidFile(
  file: File | { data: Buffer | Uint8Array; type?: string; filename?: string }
): { valid: boolean; error?: string } {
  // Vérifier le type
  const fileType = file instanceof File ? file.type : file.type || "";
  if (!VALIDATION_LIMITS.ALLOWED_FILE_TYPES.includes(fileType)) {
    return { valid: false, error: ERROR_MESSAGES.FILE_INVALID_TYPE };
  }

  // Vérifier la taille
  const fileSize = file instanceof File ? file.size : file.data.length;
  if (fileSize > VALIDATION_LIMITS.FILE_MAX_SIZE) {
    return {
      valid: false,
      error: ERROR_MESSAGES.FILE_TOO_LARGE(VALIDATION_LIMITS.FILE_MAX_SIZE / (1024 * 1024)),
    };
  }

  return { valid: true };
}

/**
 * Sanitize une string pour éviter XSS
 * (Version simple - pour production, utiliser une lib comme DOMPurify)
 */
export function sanitizeString(input: string): string {
  if (!input || typeof input !== "string") return "";

  return input
    .trim()
    .replace(/[<>]/g, "") // Enlever < et >
    .replace(/javascript:/gi, "") // Enlever javascript:
    .replace(/on\w+=/gi, "") // Enlever les event handlers (onclick=, onload=, etc.)
    .substring(0, 5000); // Limite absolue
}

/**
 * Sanitize un numéro de téléphone
 */
export function sanitizePhone(phone: string): string {
  if (!phone || typeof phone !== "string") return "";
  // Garder seulement les chiffres et le +
  return phone.replace(/[^0-9+]/g, "").substring(0, 15);
}
