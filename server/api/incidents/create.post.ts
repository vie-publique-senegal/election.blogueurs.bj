import { createItem, uploadFiles, readItems } from "@directus/sdk";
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
  sanitizeString,
  sanitizePhone,
} from "~/shared/validation/incident-validation";

interface IncidentReportPayload {
  type: string;
  severity: string;
  description: string;
  scope_level: string;
  department: number;
  municipality?: number;
  bureau?: string;
  reporter_type: string;
  reporter_name?: string;
  reporter_email?: string;
  reporter_phone?: string;
  election?: number;
  status: string;
}

export default defineEventHandler(async (event) => {
  try {
    const form = await readMultipartFormData(event);
    if (!form) {
      throw createError({ statusCode: 400, message: "Formulaire invalide" });
    }

    const getField = (name: string) => form.find((f) => f.name === name);
    const getFieldString = (name: string): string | undefined => {
      const field = getField(name);
      return field?.data ? field.data.toString("utf-8").trim() : undefined;
    };

    // Extraction des champs
    const typeRaw = getFieldString("type");
    const severityRaw = getFieldString("severity");
    const descriptionRaw = getFieldString("description");
    const scope_levelRaw = getFieldString("scope_level");
    const departmentStr = getFieldString("department");
    const reporter_typeRaw = getFieldString("reporter_type");
    const municipalityStr = getFieldString("municipality");
    const bureauRaw = getFieldString("bureau");
    const reporter_nameRaw = getFieldString("reporter_name");
    const reporter_emailRaw = getFieldString("reporter_email");
    const reporter_phoneRaw = getFieldString("reporter_phone");
    const electionStr = getFieldString("election");

    // Validation des champs requis
    if (!typeRaw) throw createError({ statusCode: 400, message: ERROR_MESSAGES.REQUIRED("type") });
    if (!severityRaw) throw createError({ statusCode: 400, message: ERROR_MESSAGES.REQUIRED("severity") });
    if (!descriptionRaw) throw createError({ statusCode: 400, message: ERROR_MESSAGES.REQUIRED("description") });
    if (!scope_levelRaw) throw createError({ statusCode: 400, message: ERROR_MESSAGES.REQUIRED("scope_level") });
    if (!departmentStr) throw createError({ statusCode: 400, message: ERROR_MESSAGES.REQUIRED("department") });
    if (!reporter_typeRaw) throw createError({ statusCode: 400, message: ERROR_MESSAGES.REQUIRED("reporter_type") });

    // Validation des enums
    if (!isValidIncidentType(typeRaw)) {
      throw createError({
        statusCode: 400,
        message: ERROR_MESSAGES.INVALID_ENUM("type", Object.values(INCIDENT_TYPES)),
      });
    }
    const type = typeRaw;

    if (!isValidSeverity(severityRaw)) {
      throw createError({
        statusCode: 400,
        message: ERROR_MESSAGES.INVALID_ENUM("severity", Object.values(INCIDENT_SEVERITIES)),
      });
    }
    const severity = severityRaw;

    if (!isValidScopeLevel(scope_levelRaw)) {
      throw createError({
        statusCode: 400,
        message: ERROR_MESSAGES.INVALID_ENUM("scope_level", Object.values(SCOPE_LEVELS)),
      });
    }
    const scope_level = scope_levelRaw;

    if (!isValidReporterType(reporter_typeRaw)) {
      throw createError({
        statusCode: 400,
        message: ERROR_MESSAGES.INVALID_ENUM("reporter_type", Object.values(REPORTER_TYPES)),
      });
    }
    const reporter_type = reporter_typeRaw;

    // Validation description
    const descResult = isValidDescription(descriptionRaw);
    if (!descResult.valid) {
      throw createError({ statusCode: 400, message: descResult.error });
    }
    const description = sanitizeString(descriptionRaw);

    // Validation IDs
    const department = parseInt(departmentStr);
    if (isNaN(department) || department <= 0) {
      throw createError({ statusCode: 400, message: "department doit être un entier positif" });
    }

    let municipality: number | undefined;
    if (municipalityStr) {
      municipality = parseInt(municipalityStr);
      if (isNaN(municipality) || municipality <= 0) {
        throw createError({ statusCode: 400, message: "municipality doit être un entier positif" });
      }
    }

    let election: number | undefined;
    if (electionStr) {
      election = parseInt(electionStr);
      if (isNaN(election) || election <= 0) {
        throw createError({ statusCode: 400, message: "election doit être un entier positif" });
      }
    }

    // Validation conditionnelle scope_level
    if (scope_level !== SCOPE_LEVELS.DEPARTMENT && !municipality) {
      throw createError({ statusCode: 400, message: ERROR_MESSAGES.MUNICIPALITY_REQUIRED });
    }

    let bureau: string | undefined;
    if (scope_level === SCOPE_LEVELS.BUREAU) {
      if (!bureauRaw) {
        throw createError({ statusCode: 400, message: ERROR_MESSAGES.BUREAU_REQUIRED });
      }
      if (!isValidBureau(bureauRaw)) {
        throw createError({ statusCode: 400, message: ERROR_MESSAGES.INVALID_FORMAT("bureau") });
      }
      bureau = sanitizeString(bureauRaw).toUpperCase();
    }

    // Validation conditionnelle reporter_type
    let reporter_name: string | undefined;
    if (reporter_type === REPORTER_TYPES.SIGNED) {
      if (!reporter_nameRaw) {
        throw createError({ statusCode: 400, message: ERROR_MESSAGES.REPORTER_NAME_REQUIRED });
      }
      const nameResult = isValidReporterName(reporter_nameRaw);
      if (!nameResult.valid) {
        throw createError({ statusCode: 400, message: nameResult.error });
      }
      reporter_name = sanitizeString(reporter_nameRaw);
    } else if (reporter_nameRaw) {
      reporter_name = sanitizeString(reporter_nameRaw);
    }

    // Validation email & téléphone
    let reporter_email: string | undefined;
    if (reporter_emailRaw) {
      if (!isValidEmail(reporter_emailRaw)) {
        throw createError({ statusCode: 400, message: ERROR_MESSAGES.INVALID_EMAIL });
      }
      reporter_email = sanitizeString(reporter_emailRaw).toLowerCase();
    }

    let reporter_phone: string | undefined;
    if (reporter_phoneRaw) {
      if (!isValidPhoneBenin(reporter_phoneRaw)) {
        throw createError({ statusCode: 400, message: ERROR_MESSAGES.INVALID_PHONE });
      }
      reporter_phone = sanitizePhone(reporter_phoneRaw);
    }

    // Vérifier que les IDs existent dans Directus
    const adminDirectus = getCmsClient();

    try {
      const depts = await adminDirectus.request(
        readItems("lei_departements", {
          fields: ["id"],
          filter: { id: { _eq: department }, status: { _eq: "published" } },
          limit: 1,
        })
      );
      if (!depts || depts.length === 0) {
        throw createError({
          statusCode: 400,
          message: `Le département avec l'ID ${department} n'existe pas`,
        });
      }

      if (municipality) {
        const communes = await adminDirectus.request(
          readItems("lei_communes", {
            fields: ["id"],
            filter: {
              id: { _eq: municipality },
              status: { _eq: "published" },
              departement: { _eq: department },
            },
            limit: 1,
          })
        );
        if (!communes || communes.length === 0) {
          throw createError({
            statusCode: 400,
            message: `La commune avec l'ID ${municipality} n'existe pas dans ce département`,
          });
        }
      }

      if (election) {
        const elections = await adminDirectus.request(
          readItems("lei_elections", {
            fields: ["id"],
            filter: { id: { _eq: election } },
            limit: 1,
          })
        );
        if (!elections || elections.length === 0) {
          throw createError({
            statusCode: 400,
            message: `L'élection avec l'ID ${election} n'existe pas`,
          });
        }
      }
    } catch (err: any) {
      if (err.statusCode) throw err;
      console.error("[incidents/create] Erreur validation IDs:", err);
      throw createError({
        statusCode: 500,
        message: "Erreur lors de la validation des données",
      });
    }

    // Traiter le fichier
    const fileField = getField("attachment");
    let attachmentId: string | null = null;

    if (fileField && fileField.data) {
      const fileValidation = isValidFile(fileField);
      if (!fileValidation.valid) {
        throw createError({ statusCode: 400, message: fileValidation.error });
      }

      try {
        const mimeType = fileField.type || "";
        const fileFormData = new FormData();
        fileFormData.append(
          "file",
          new File([fileField.data], fileField.filename || "attachment.jpg", { type: mimeType })
        );

        const uploadResponse = await adminDirectus.request(uploadFiles(fileFormData));
        const fileObj = Array.isArray(uploadResponse) ? uploadResponse[0] : uploadResponse;
        attachmentId = (fileObj as any)?.id ?? (fileObj as any)?.data?.id;
      } catch (err: any) {
        console.error("[incidents/create] Erreur upload fichier:", err);
        throw createError({ statusCode: 500, message: "Erreur lors de l'upload du fichier" });
      }
    }

    // Créer l'incident
    const incidentData: IncidentReportPayload = {
      type,
      severity,
      description,
      scope_level,
      department,
      reporter_type,
      status: "new",
    };

    if (municipality) incidentData.municipality = municipality;
    if (bureau) incidentData.bureau = bureau;
    if (reporter_name) incidentData.reporter_name = reporter_name;
    if (reporter_email) incidentData.reporter_email = reporter_email;
    if (reporter_phone) incidentData.reporter_phone = reporter_phone;
    if (election) incidentData.election = election;

    const incidentPayload: any = { ...incidentData };
    if (attachmentId) {
      incidentPayload.attachments = attachmentId;
    }

    const incident = await adminDirectus.request(
      createItem("incident_reports", incidentPayload)
    );

    if (reporter_email) {
      console.log(`[incidents/create] Email à: ${reporter_email}`);
    }

    return {
      success: true,
      incident_id: (incident as any).id,
      message: "Signalement soumis avec succès",
    };
  } catch (error: any) {
    console.error("[incidents/create] Erreur:", error);

    if (error.statusCode) {
      throw error;
    }

    throw createError({
      statusCode: 500,
      message: error?.message || "Erreur lors de la soumission",
    });
  }
});
