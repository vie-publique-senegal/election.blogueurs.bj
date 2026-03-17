<template>
  <UModal v-model="isOpen" @close="handleClose">
    <UCard :ui="{ ring: '', divide: 'divide-y divide-gray-100 dark:divide-gray-800' }">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-xl font-bold text-gray-900 dark:text-white">
            Signaler un incident
          </h3>
          <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark-20-solid" class="-my-1" @click="handleClose" />
        </div>
      </template>

      <!-- Message de succès -->
      <UAlert
        v-if="successMessage"
        color="green"
        variant="soft"
        :title="successMessage"
        class="mb-4"
      />

      <!-- Erreurs -->
      <UAlert
        v-if="errors.length > 0"
        color="red"
        variant="soft"
        title="Erreurs détectées"
        class="mb-4"
      >
        <template #description>
          <ul class="list-disc list-inside">
            <li v-for="(error, i) in errors" :key="i">{{ error.message }}</li>
          </ul>
        </template>
      </UAlert>

      <!-- Formulaire -->
      <form v-if="!successMessage" @submit.prevent="handleSubmit" class="space-y-4">
        <!-- Type -->
        <UFormGroup label="Type d'incident *" :error="getFieldError('type')">
          <USelectMenu
            v-model="form.type"
            :options="typeOptions"
            placeholder="Sélectionner un type"
            value-attribute="value"
            option-attribute="label"
            @change="validateFieldRealtime('type')"
          />
        </UFormGroup>

        <!-- Sévérité -->
        <UFormGroup label="Sévérité *" :error="getFieldError('severity')">
          <USelectMenu
            v-model="form.severity"
            :options="severityOptions"
            placeholder="Sélectionner une sévérité"
            value-attribute="value"
            option-attribute="label"
            @change="validateFieldRealtime('severity')"
          />
        </UFormGroup>

        <!-- Description -->
        <UFormGroup label="Description *" :error="getFieldError('description')">
          <UTextarea
            v-model="form.description"
            placeholder="Décrivez l'incident en détail (minimum 10 caractères)..."
            :rows="4"
            @blur="validateFieldRealtime('description')"
          />
          <template #hint>
            <span :class="form.description.length > 2000 ? 'text-red-500' : ''">
              {{ form.description.length }}/2000 caractères
            </span>
          </template>
        </UFormGroup>

        <!-- Niveau -->
        <UFormGroup label="Niveau de localisation *" :error="getFieldError('scope_level')">
          <USelectMenu
            v-model="form.scope_level"
            :options="scopeOptions"
            placeholder="Sélectionner un niveau"
            value-attribute="value"
            option-attribute="label"
            @change="validateFieldRealtime('scope_level')"
          />
        </UFormGroup>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Département -->
          <UFormGroup label="Département *" :error="getFieldError('department')">
            <USelectMenu
              v-model="form.department"
              :options="departmentOptions"
              option-attribute="label"
              value-attribute="value"
              placeholder="Sélectionner"
              searchable
              searchable-placeholder="Chercher..."
              @change="onDepartmentChange"
            />
          </UFormGroup>

          <!-- Commune -->
          <UFormGroup v-if="form.scope_level !== 'department'" label="Commune *" :error="getFieldError('municipality')">
            <USelectMenu
              v-model="form.municipality"
              :options="municipalityOptions"
              option-attribute="label"
              value-attribute="value"
              :disabled="!form.department"
              placeholder="Sélectionner"
              searchable
              searchable-placeholder="Chercher..."
              @change="validateFieldRealtime('municipality')"
            />
          </UFormGroup>
        </div>

        <!-- Bureau -->
        <UFormGroup v-if="form.scope_level === 'bureau'" label="Bureau de vote *" :error="getFieldError('bureau')">
          <UInput
            v-model="form.bureau"
            placeholder="Ex: BV-001 ou 123"
            @blur="validateFieldRealtime('bureau')"
          />
          <template #hint>
            Format alphanumérique (lettres et chiffres acceptés)
          </template>
        </UFormGroup>

        <!-- Type de signalement -->
        <UFormGroup label="Type de signalement *" :error="getFieldError('reporter_type')">
          <URadioGroup
            v-model="form.reporter_type"
            :options="reporterTypeOptions"
            @change="validateFieldRealtime('reporter_type')"
          />
        </UFormGroup>

        <!-- Nom (si signé) -->
        <UFormGroup v-if="form.reporter_type === 'signed'" label="Votre nom *" :error="getFieldError('reporter_name')">
          <UInput
            v-model="form.reporter_name"
            placeholder="Jean Doe"
            @blur="validateFieldRealtime('reporter_name')"
          />
          <template #hint>
            Minimum 2 caractères
          </template>
        </UFormGroup>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Email -->
          <UFormGroup label="Email (recommandé)" :error="getFieldError('reporter_email')">
            <UInput
              v-model="form.reporter_email"
              type="email"
              placeholder="votre@email.com"
              @blur="validateFieldRealtime('reporter_email')"
            />
            <template v-if="!getFieldError('reporter_email')" #hint>
              Pour recevoir une confirmation
            </template>
          </UFormGroup>

          <!-- Téléphone -->
          <UFormGroup label="Téléphone (optionnel)" :error="getFieldError('reporter_phone')">
            <UInput
              v-model="form.reporter_phone"
              type="tel"
              placeholder="+229XXXXXXXX ou XXXXXXXX"
              @blur="validateFieldRealtime('reporter_phone')"
            />
            <template v-if="!getFieldError('reporter_phone')" #hint>
              Format: +229XXXXXXXX
            </template>
          </UFormGroup>
        </div>

        <!-- Pièces jointes (photos) -->
        <UFormGroup label="Pièce jointe (optionnel)" :error="getFieldError('attachment')">
          <div class="space-y-2">
            <label
              class="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary transition-colors"
              :class="form.attachment ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-gray-600'"
            >
              <div class="flex flex-col items-center">
                <UIcon name="i-heroicons-camera" class="h-8 w-8 text-gray-400 mb-2" />
                <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Prendre une photo ou choisir un fichier
                </span>
                <span class="text-xs text-gray-500 mt-1">JPG, PNG ou WEBP (max 20 Mo)</span>
              </div>
              <input
                ref="fileInput"
                type="file"
                accept="image/*"
                capture="environment"
                class="hidden"
                @change="handleFileSelect"
              />
            </label>

            <!-- Fichier sélectionné -->
            <div v-if="form.attachment" class="flex items-center justify-between bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
              <div class="flex items-center gap-2 min-w-0">
                <UIcon name="i-heroicons-photo" class="h-4 w-4 shrink-0 text-gray-500" />
                <span class="text-xs truncate">{{ form.attachment.name }}</span>
                <span class="text-xs text-gray-500">({{ formatFileSize(form.attachment.size) }})</span>
              </div>
              <button
                type="button"
                class="shrink-0 text-red-500 hover:text-red-700"
                @click="removeFile"
              >
                <UIcon name="i-heroicons-x-mark" class="h-4 w-4" />
              </button>
            </div>
          </div>
        </UFormGroup>

        <!-- Actions -->
        <div class="flex gap-3 pt-4 justify-end">
          <UButton type="button" color="gray" variant="ghost" @click="handleClose" :disabled="loading">
            Annuler
          </UButton>
          <UButton
            type="submit"
            :loading="loading"
            :disabled="loading || !isFormValid"
            class="text-white dark:text-white"
          >
            Soumettre le signalement
          </UButton>
        </div>
      </form>

      <!-- Bouton après succès -->
      <div v-else class="flex justify-end pt-4">
        <UButton @click="handleClose">Fermer</UButton>
      </div>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
interface Department {
  id: number;
  nom: string;
}

interface Municipality {
  id: number;
  nom: string;
}

interface Props {
  modelValue: boolean;
}

interface Emit {
  (e: "update:modelValue", value: boolean): void;
  (e: "success"): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emit>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

const {
  form,
  loading,
  errors,
  successMessage,
  submitReport,
  resetForm,
  getFieldError,
  validateFieldRealtime,
  INCIDENT_TYPES,
  INCIDENT_SEVERITIES,
  SCOPE_LEVELS,
  REPORTER_TYPES,
} = useIncidentReports();

const severityOptions = [
  { label: "Basse", value: INCIDENT_SEVERITIES.LOW },
  { label: "Moyenne", value: INCIDENT_SEVERITIES.MEDIUM },
  { label: "Haute", value: INCIDENT_SEVERITIES.HIGH },
  { label: "Critique", value: INCIDENT_SEVERITIES.CRITICAL },
];

const scopeOptions = [
  { label: "Département", value: SCOPE_LEVELS.DEPARTMENT },
  { label: "Commune", value: SCOPE_LEVELS.MUNICIPALITY },
  { label: "Bureau de vote", value: SCOPE_LEVELS.BUREAU },
];

const reporterTypeOptions = [
  { label: "Anonyme", value: REPORTER_TYPES.ANONYMOUS },
  { label: "Signé", value: REPORTER_TYPES.SIGNED },
];

// Départements et communes
const departments = ref<Department[]>([]);
const municipalities = ref<Municipality[]>([]);
const loadingDepts = ref(false);
const loadingMunicipalities = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

// Options pour les types d'incidents (définis dans le schéma Directus)
const typeOptions = [
  { label: "Problème de dépouillement", value: "depouillement" },
  { label: "Manque de matériel", value: "materiel" },
  { label: "Problème de sécurité", value: "securite" },
  { label: "Problème de processus", value: "processus" },
  { label: "Problème de documentation", value: "documentation" },
  { label: "Autre", value: "autre" },
];

const departmentOptions = computed(() => {
  return departments.value.map((d) => ({ label: d.nom, value: d.id }));
});

const municipalityOptions = computed(() => {
  return municipalities.value.map((m) => ({ label: m.nom, value: m.id }));
});

// Vérifier si le formulaire est valide (tous les champs requis sont remplis)
const isFormValid = computed(() => {
  // Champs toujours requis
  if (!form.type || !form.severity || !form.description || !form.scope_level || !form.department || !form.reporter_type) {
    return false;
  }

  // Description minimum 10 caractères
  if (form.description.trim().length < 10) {
    return false;
  }

  // Commune requise si scope_level n'est pas "department"
  if (form.scope_level !== SCOPE_LEVELS.DEPARTMENT && !form.municipality) {
    return false;
  }

  // Bureau requis si scope_level est "bureau"
  if (form.scope_level === SCOPE_LEVELS.BUREAU && !form.bureau) {
    return false;
  }

  // Nom requis si reporter_type est "signed"
  if (form.reporter_type === REPORTER_TYPES.SIGNED && (!form.reporter_name || form.reporter_name.trim().length < 2)) {
    return false;
  }

  return true;
});

const fetchDepartments = async () => {
  loadingDepts.value = true;
  try {
    const data = await $fetch<any>("/api/incidents/departments");
    departments.value = data?.data || [];
  } catch (err) {
    console.error("Erreur chargement départements:", err);
  } finally {
    loadingDepts.value = false;
  }
};

const fetchMunicipalities = async (deptId: number) => {
  if (!deptId) {
    municipalities.value = [];
    return;
  }

  loadingMunicipalities.value = true;
  try {
    const res = await $fetch<any>(`/api/incidents/municipalities?departmentId=${deptId}`);
    municipalities.value = res?.data || [];
  } catch (err) {
    console.error("Erreur chargement communes:", err);
    municipalities.value = [];
  } finally {
    loadingMunicipalities.value = false;
  }
};

const onDepartmentChange = () => {
  form.municipality = null;
  if (form.department) {
    fetchMunicipalities(form.department);
  }
  // Valider après changement
  validateFieldRealtime('department');
};

const handleFileSelect = (e: Event) => {
  const files = (e.target as HTMLInputElement).files;
  if (files && files[0]) {
    form.attachment = files[0];
    // Valider le fichier
    validateFieldRealtime('attachment');
  }
};

const removeFile = () => {
  form.attachment = null;
  // Reset input value pour permettre de re-sélectionner le même fichier
  if (fileInput.value) {
    fileInput.value.value = "";
  }
};

// Formater la taille du fichier
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + " " + sizes[i];
};

const handleSubmit = async () => {
  const success = await submitReport();
  if (success) {
    setTimeout(() => {
      emit("success");
      handleClose();
    }, 2000);
  }
};

const handleClose = () => {
  if (!successMessage.value) {
    resetForm();
  }
  isOpen.value = false;
};

onMounted(() => {
  fetchDepartments();
});
</script>
