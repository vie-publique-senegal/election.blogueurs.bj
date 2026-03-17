import {
  INCIDENT_TYPES,
  INCIDENT_SEVERITIES,
  SCOPE_LEVELS,
  REPORTER_TYPES,
  ERROR_MESSAGES,
  isValidIncidentType,
  isValidSeverity,
  isValidScopeLevel,
  isValidReporterType,
  isValidEmail,
  isValidPhoneBenin,
  isValidBureau,
  isValidDescription,
  isValidReporterName,
  isValidFile,
  type IncidentType,
  type IncidentSeverity,
  type ScopeLevel,
  type ReporterType,
} from "~/shared/validation/incident-validation";

export interface IncidentReportForm {
  type: IncidentType | "";
  severity: IncidentSeverity | "";
  description: string;
  scope_level: ScopeLevel | "";
  department: number | null;
  municipality: number | null;
  bureau: string;
  reporter_type: ReporterType;
  reporter_name: string;
  reporter_email: string;
  reporter_phone: string;
  election: number | null;
  attachment: File | null;
}

interface IncidentReportError {
  field?: string;
  message: string;
}

export const useIncidentReports = () => {
  const form = reactive<IncidentReportForm>({
    type: "",
    severity: "",
    description: "",
    scope_level: "",
    department: null,
    municipality: null,
    bureau: "",
    reporter_type: REPORTER_TYPES.ANONYMOUS,
    reporter_name: "",
    reporter_email: "",
    reporter_phone: "",
    election: null,
    attachment: null,
  });

  const loading = ref(false);
  const errors = ref<IncidentReportError[]>([]);
  const successMessage = ref("");

  // Valider un champ spécifique
  const validateField = (fieldName: keyof IncidentReportForm): IncidentReportError | null => {
    const value = form[fieldName];

    switch (fieldName) {
      case "type":
        if (!form.type) {
          return { field: "type", message: ERROR_MESSAGES.REQUIRED("type d'incident") };
        }
        if (!isValidIncidentType(form.type)) {
          return {
            field: "type",
            message: ERROR_MESSAGES.INVALID_ENUM(
              "type",
              Object.values(INCIDENT_TYPES)
            ),
          };
        }
        break;

      case "severity":
        if (!form.severity) {
          return { field: "severity", message: ERROR_MESSAGES.REQUIRED("sévérité") };
        }
        if (!isValidSeverity(form.severity)) {
          return {
            field: "severity",
            message: ERROR_MESSAGES.INVALID_ENUM(
              "sévérité",
              Object.values(INCIDENT_SEVERITIES)
            ),
          };
        }
        break;

      case "description": {
        const result = isValidDescription(form.description);
        if (!result.valid) {
          return { field: "description", message: result.error! };
        }
        break;
      }

      case "scope_level":
        if (!form.scope_level) {
          return { field: "scope_level", message: ERROR_MESSAGES.REQUIRED("niveau") };
        }
        if (!isValidScopeLevel(form.scope_level)) {
          return {
            field: "scope_level",
            message: ERROR_MESSAGES.INVALID_ENUM(
              "niveau",
              Object.values(SCOPE_LEVELS)
            ),
          };
        }
        break;

      case "department":
        if (!form.department) {
          return { field: "department", message: ERROR_MESSAGES.REQUIRED("département") };
        }
        break;

      case "municipality":
        if (form.scope_level !== SCOPE_LEVELS.DEPARTMENT && !form.municipality) {
          return { field: "municipality", message: ERROR_MESSAGES.MUNICIPALITY_REQUIRED };
        }
        break;

      case "bureau":
        if (form.scope_level === SCOPE_LEVELS.BUREAU) {
          if (!form.bureau) {
            return { field: "bureau", message: ERROR_MESSAGES.BUREAU_REQUIRED };
          }
          if (!isValidBureau(form.bureau)) {
            return { field: "bureau", message: ERROR_MESSAGES.INVALID_FORMAT("bureau") };
          }
        }
        break;

      case "reporter_type":
        if (!form.reporter_type) {
          return {
            field: "reporter_type",
            message: ERROR_MESSAGES.REQUIRED("mode de signalement"),
          };
        }
        if (!isValidReporterType(form.reporter_type)) {
          return {
            field: "reporter_type",
            message: ERROR_MESSAGES.INVALID_ENUM(
              "type de signalant",
              Object.values(REPORTER_TYPES)
            ),
          };
        }
        break;

      case "reporter_name":
        if (form.reporter_type === REPORTER_TYPES.SIGNED) {
          const result = isValidReporterName(form.reporter_name);
          if (!result.valid) {
            return { field: "reporter_name", message: result.error! };
          }
        }
        break;

      case "reporter_email":
        if (form.reporter_email) {
          if (!isValidEmail(form.reporter_email)) {
            return { field: "reporter_email", message: ERROR_MESSAGES.INVALID_EMAIL };
          }
        }
        break;

      case "reporter_phone":
        if (form.reporter_phone) {
          if (!isValidPhoneBenin(form.reporter_phone)) {
            return { field: "reporter_phone", message: ERROR_MESSAGES.INVALID_PHONE };
          }
        }
        break;

      case "attachment":
        if (form.attachment) {
          const result = isValidFile(form.attachment);
          if (!result.valid) {
            return { field: "attachment", message: result.error! };
          }
        }
        break;
    }

    return null;
  };

  // Valider tous les champs
  const validateForm = (): boolean => {
    errors.value = [];

    const fieldsToValidate: (keyof IncidentReportForm)[] = [
      "type",
      "severity",
      "description",
      "scope_level",
      "department",
      "municipality",
      "bureau",
      "reporter_type",
      "reporter_name",
      "reporter_email",
      "reporter_phone",
      "attachment",
    ];

    for (const field of fieldsToValidate) {
      const error = validateField(field);
      if (error) {
        errors.value.push(error);
      }
    }

    return errors.value.length === 0;
  };

  // Récupérer une erreur pour un champ
  const getFieldError = (fieldName: string): string | undefined => {
    return errors.value.find((e) => e.field === fieldName)?.message;
  };

  // Valider un champ en temps réel (pour UX)
  const validateFieldRealtime = (fieldName: keyof IncidentReportForm) => {
    // Supprimer l'erreur existante pour ce champ
    errors.value = errors.value.filter((e) => e.field !== fieldName);

    // Valider et ajouter l'erreur si présente
    const error = validateField(fieldName);
    if (error) {
      errors.value.push(error);
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    form.type = "";
    form.severity = "";
    form.description = "";
    form.scope_level = "";
    form.department = null;
    form.municipality = null;
    form.bureau = "";
    form.reporter_type = REPORTER_TYPES.ANONYMOUS;
    form.reporter_name = "";
    form.reporter_email = "";
    form.reporter_phone = "";
    form.election = null;
    form.attachment = null;
    errors.value = [];
    successMessage.value = "";
  };

  // Soumettre le signalement
  const submitReport = async (): Promise<boolean> => {
    if (!validateForm()) {
      return false;
    }

    loading.value = true;
    errors.value = [];
    successMessage.value = "";

    try {
      const formData = new FormData();

      // Ajouter tous les champs de texte
      formData.append("type", form.type);
      formData.append("severity", form.severity);
      formData.append("description", form.description.trim());
      formData.append("scope_level", form.scope_level);
      formData.append("department", form.department?.toString() || "");
      formData.append("reporter_type", form.reporter_type);

      if (form.municipality) {
        formData.append("municipality", form.municipality.toString());
      }

      if (form.bureau) {
        formData.append("bureau", form.bureau.trim().toUpperCase());
      }

      if (form.reporter_name) {
        formData.append("reporter_name", form.reporter_name.trim());
      }

      if (form.reporter_email) {
        formData.append("reporter_email", form.reporter_email.trim().toLowerCase());
      }

      if (form.reporter_phone) {
        formData.append("reporter_phone", form.reporter_phone.trim());
      }

      if (form.election) {
        formData.append("election", form.election.toString());
      }

      // Ajouter le fichier (un seul)
      if (form.attachment) {
        formData.append("attachment", form.attachment);
      }

      const response = await $fetch("/api/incidents/create", {
        method: "POST",
        body: formData,
      });

      successMessage.value =
        "Signalement soumis avec succès ! Merci de votre contribution.";

      if (form.reporter_email) {
        successMessage.value +=
          " Un email de confirmation a été envoyé à votre adresse.";
      }

      return true;
    } catch (error: any) {
      const message =
        error?.data?.message || error?.message || "Erreur lors de la soumission";

      errors.value.push({
        message,
      });

      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    form,
    loading,
    errors,
    successMessage,
    validateField,
    validateFieldRealtime,
    validateForm,
    getFieldError,
    resetForm,
    submitReport,
    // Export des constantes pour les options de formulaire
    INCIDENT_TYPES,
    INCIDENT_SEVERITIES,
    SCOPE_LEVELS,
    REPORTER_TYPES,
  };
};
