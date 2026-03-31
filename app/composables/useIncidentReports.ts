import {
  INCIDENT_TYPES,
  SCOPE_LEVELS,
  ERROR_MESSAGES,
  isValidIncidentType,
  isValidScopeLevel,
  isValidEmail,
  isValidPhoneBenin,
  isValidBureau,
  isValidDescription,
  isValidReporterName,
  isValidFile,
  type IncidentType,
  type ScopeLevel,
} from "~/shared/validation/incident-validation";

export interface IncidentReportForm {
  type: IncidentType | "";
  description: string;
  scope_level: ScopeLevel | "";
  department: number | null;
  municipality: number | null;
  bureau: string;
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
    description: "",
    scope_level: "",
    department: null,
    municipality: null,
    bureau: "",
    reporter_name: "",
    reporter_email: "",
    reporter_phone: "",
    election: null,
    attachment: null,
  });

  const loading = ref(false);
  const errors = ref<IncidentReportError[]>([]);
  const successMessage = ref("");
  const validateField = (fieldName: keyof IncidentReportForm): IncidentReportError | null => {
    const value = form[fieldName];

    switch (fieldName) {
      case "type":
        if (form.type && !isValidIncidentType(form.type)) {
          return {
            field: "type",
            message: ERROR_MESSAGES.INVALID_ENUM(
              "type",
              Object.values(INCIDENT_TYPES)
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
        if (form.scope_level && !isValidScopeLevel(form.scope_level)) {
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
        break;

      case "municipality":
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

      case "reporter_name":
        if (form.reporter_name) {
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
  const validateForm = (): boolean => {
    errors.value = [];

    const fieldsToValidate: (keyof IncidentReportForm)[] = [
      "type",
      "description",
      "scope_level",
      "department",
      "municipality",
      "bureau",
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
  const getFieldError = (fieldName: string): string | undefined => {
    return errors.value.find((e) => e.field === fieldName)?.message;
  };
  const validateFieldRealtime = (fieldName: keyof IncidentReportForm) => {
    errors.value = errors.value.filter((e) => e.field !== fieldName);
    const error = validateField(fieldName);
    if (error) {
      errors.value.push(error);
    }
  };
  const resetForm = () => {
    form.type = "";
    form.description = "";
    form.scope_level = "";
    form.department = null;
    form.municipality = null;
    form.bureau = "";
    form.reporter_name = "";
    form.reporter_email = "";
    form.reporter_phone = "";
    form.election = null;
    form.attachment = null;
    errors.value = [];
    successMessage.value = "";
  };
  const submitReport = async (): Promise<boolean> => {
    if (!validateForm()) {
      return false;
    }

    loading.value = true;
    errors.value = [];
    successMessage.value = "";

    try {
      const formData = new FormData();
      if (form.type) formData.append("type", form.type);
      formData.append("description", form.description.trim());
      if (form.scope_level) formData.append("scope_level", form.scope_level);
      if (form.department) formData.append("department", form.department.toString());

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
    INCIDENT_TYPES,
    SCOPE_LEVELS,
  };
};
