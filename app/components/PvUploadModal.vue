<template>
  <UModal v-model="isOpen" :ui="{ width: 'sm:max-w-lg' }">
    <div class="p-6">
      <div class="mb-6 flex items-center gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <UIcon name="i-heroicons-arrow-up-tray" class="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 class="text-base font-black uppercase tracking-tight text-gray-900 dark:text-white">Uploader un PV</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            <template v-if="activeElection">{{ activeElection.name }} ({{ activeElection.year }})</template>
            <template v-else>Aucune élection active</template>
          </p>
        </div>
      </div>

      <!-- Feature désactivé -->
      <div v-if="!activeElection && !loadingElection" class="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-4 text-center">
        <UIcon name="i-heroicons-lock-closed" class="mx-auto mb-2 h-8 w-8 text-amber-500" />
        <p class="text-sm font-bold text-amber-800 dark:text-amber-200">Upload désactivé</p>
        <p class="mt-1 text-xs text-amber-700 dark:text-amber-300">L'upload de PVs n'est pas activé pour le moment.</p>
      </div>

      <form v-else class="space-y-4" @submit.prevent="handleUpload">
        <!-- Tour -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Tour <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <select
              v-model="form.tour"
              required
              class="block w-full appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2.5 pr-8 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40"
            >
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="">— Sélectionner —</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="1">1er tour</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="2">2ème tour</option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        <!-- Département -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Département <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <select
              v-model="form.department"
              required
              :disabled="loadingDepts"
              class="block w-full appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2.5 pr-8 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 disabled:opacity-50"
              @change="onDepartmentChange"
            >
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="">— Sélectionner un département —</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" v-for="dept in departments" :key="dept.id" :value="dept.nom">{{ dept.nom }}</option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        <!-- Commune -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Commune <span class="text-red-500">*</span>
          </label>
          <div class="relative">
            <select
              v-model="form.municipality"
              required
              :disabled="!form.department || loadingMunicipalities"
              class="block w-full appearance-none rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2.5 pr-8 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 disabled:opacity-50"
            >
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" value="">{{ form.department ? '— Sélectionner une commune —' : '— Choisir un département d\'abord —' }}</option>
              <option class="bg-white dark:bg-[#0e1110] dark:text-gray-200" v-for="m in municipalities" :key="m.id" :value="m.nom">{{ m.nom }}</option>
            </select>
            <UIcon name="i-heroicons-chevron-down" class="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
          </div>
        </div>

        <!-- Bureau de vote -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Bureau de vote <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.bureau"
            type="text"
            required
            placeholder="ex: Bureau 003"
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40"
          />
        </div>

        <!-- Image -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Photo du PV <span class="text-red-500">*</span>
          </label>
          <div
            class="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/10 px-4 py-6 text-center transition-colors hover:border-primary/40 hover:bg-primary/5"
            :class="{ 'border-primary/60 bg-primary/5': selectedFile }"
            @dragover.prevent
            @drop.prevent="onDrop"
          >
            <input
              ref="fileInput"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              class="absolute inset-0 cursor-pointer opacity-0"
              @change="onFileChange"
            />
            <UIcon
              :name="selectedFile ? 'i-heroicons-photo' : 'i-heroicons-arrow-up-tray'"
              class="mx-auto mb-2 h-8 w-8"
              :class="selectedFile ? 'text-primary' : 'text-gray-300 dark:text-gray-600'"
            />
            <p v-if="selectedFile" class="text-xs font-bold text-primary truncate max-w-xs">
              {{ selectedFile.name }}
            </p>
            <p v-else class="text-xs text-gray-400">
              Glisser-déposer ou <span class="font-bold text-primary">cliquer</span> pour sélectionner
            </p>
            <p class="mt-1 text-[10px] text-gray-400">JPG, PNG, WEBP — max 20 Mo</p>
          </div>
        </div>

        <!-- Erreur -->
        <div v-if="errorMsg" class="rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {{ errorMsg }}
        </div>

        <!-- Succès -->
        <div v-if="successMsg" class="rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 px-4 py-3 text-xs font-medium text-green-700 dark:text-green-300">
          {{ successMsg }}
        </div>

        <div class="flex gap-3 pt-2">
          <UButton
            type="button"
            color="gray"
            variant="soft"
            class="flex-1 font-black uppercase tracking-widest"
            @click="isOpen = false"
          >
            Annuler
          </UButton>
          <UButton
            type="submit"
            color="primary"
            class="flex-1 font-black uppercase tracking-widest"
            :loading="uploading"
            :disabled="uploading || !selectedFile || !form.tour || !form.department || !form.municipality || !form.bureau"
          >
            Soumettre
          </UButton>
        </div>
      </form>
    </div>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean;
}>();
const emit = defineEmits<{
  (e: "update:modelValue", val: boolean): void;
  (e: "success"): void;
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

// Active election
const { data: electionData, pending: loadingElection } = useFetch("/api/pvs/active-election");
const activeElection = computed(() => (electionData.value as any)?.data ?? null);

// Departments
const { data: deptsData, pending: loadingDepts } = useFetch("/api/pvs/departments");
const departments = computed<{ id: number; nom: string }[]>(() => (deptsData.value as any)?.data || []);

// Municipalities (cascade)
const loadingMunicipalities = ref(false);
const municipalities = ref<{ id: number; nom: string }[]>([]);

const fetchMunicipalities = async (deptId: number) => {
  if (!deptId) { municipalities.value = []; return; }
  loadingMunicipalities.value = true;
  try {
    const res = await $fetch<any>(`/api/pvs/municipalities?departmentId=${deptId}`);
    municipalities.value = res?.data || [];
  } catch {
    municipalities.value = [];
  } finally {
    loadingMunicipalities.value = false;
  }
};

const form = reactive({
  tour: "",
  department: "",
  municipality: "",
  bureau: "",
});

const onDepartmentChange = () => {
  form.municipality = "";
  const dept = departments.value.find((d) => d.nom === form.department);
  if (dept) fetchMunicipalities(dept.id);
  else municipalities.value = [];
};

const selectedFile = ref<File | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const errorMsg = ref("");
const successMsg = ref("");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const validateFile = (f: File): boolean => {
  if (!ALLOWED_TYPES.includes(f.type)) {
    errorMsg.value = "Seules les images JPG, PNG et WEBP sont acceptées";
    return false;
  }
  if (f.size > 20 * 1024 * 1024) {
    errorMsg.value = "Le fichier ne doit pas dépasser 20 Mo";
    return false;
  }
  return true;
};

const onFileChange = (e: Event) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f && validateFile(f)) {
    selectedFile.value = f;
    errorMsg.value = "";
  }
};

const onDrop = (e: DragEvent) => {
  const f = e.dataTransfer?.files?.[0];
  if (f && validateFile(f)) {
    selectedFile.value = f;
    errorMsg.value = "";
  }
};

const resetForm = () => {
  form.tour = "";
  form.department = "";
  form.municipality = "";
  form.bureau = "";
  selectedFile.value = null;
  municipalities.value = [];
  if (fileInput.value) fileInput.value.value = "";
};

const handleUpload = async () => {
  if (!selectedFile.value || !form.tour || !form.department || !form.municipality || !form.bureau) return;

  errorMsg.value = "";
  successMsg.value = "";
  uploading.value = true;

  try {
    const fd = new FormData();
    fd.append("file", selectedFile.value);
    fd.append("tour", form.tour);
    fd.append("department", form.department);
    fd.append("municipality", form.municipality);
    fd.append("bureau", form.bureau);

    await $fetch("/api/pvs/upload", { method: "POST", body: fd });

    successMsg.value = "PV soumis avec succès ! Il sera publié après vérification.";
    resetForm();
    emit("success");

    setTimeout(() => {
      successMsg.value = "";
      isOpen.value = false;
    }, 3000);
  } catch (err: any) {
    errorMsg.value = err?.data?.message || "Une erreur est survenue lors de l'upload";
  } finally {
    uploading.value = false;
  }
};
</script>
