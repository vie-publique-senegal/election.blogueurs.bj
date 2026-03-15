<template>
  <UModal v-model="isOpen" :ui="{ width: 'sm:max-w-lg' }">
    <div class="p-6">
      <div class="mb-6 flex items-center gap-3">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <UIcon name="i-heroicons-arrow-up-tray" class="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 class="text-base font-black uppercase tracking-tight text-gray-900 dark:text-white">Uploader un PV</h2>
          <p class="text-xs text-gray-500 dark:text-gray-400">Procès-verbal électoral (PDF ou image)</p>
        </div>
      </div>

      <form class="space-y-4" @submit.prevent="handleUpload">
        <!-- Titre -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Titre <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.title"
            type="text"
            required
            placeholder="Ex: PV Bureau 001 — Cotonou 1er"
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40"
          />
        </div>

        <!-- Élection -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Élection
          </label>
          <select
            v-model="form.election_id"
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40"
          >
            <option value="">— Sélectionner une élection —</option>
            <option v-for="el in elections" :key="el.id" :value="el.id">
              {{ el.name }} ({{ el.year }})
            </option>
          </select>
        </div>

        <!-- Localité / description -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Localité / Bureau de vote
          </label>
          <input
            v-model="form.description"
            type="text"
            placeholder="Ex: Commune d'Abomey-Calavi, Bureau 003"
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40"
          />
        </div>

        <!-- Fichier -->
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Fichier (PDF ou image) <span class="text-red-500">*</span>
          </label>
          <div
            class="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-6 text-center transition-colors hover:border-primary/40 hover:bg-primary/5"
            :class="{ 'border-primary/60 bg-primary/5': selectedFile }"
            @dragover.prevent
            @drop.prevent="onDrop"
          >
            <input
              ref="fileInput"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              class="absolute inset-0 cursor-pointer opacity-0"
              @change="onFileChange"
            />
            <UIcon
              :name="selectedFile ? 'i-heroicons-document-check' : 'i-heroicons-arrow-up-tray'"
              class="mx-auto mb-2 h-8 w-8"
              :class="selectedFile ? 'text-primary' : 'text-gray-300 dark:text-gray-600'"
            />
            <p v-if="selectedFile" class="text-xs font-bold text-primary truncate max-w-xs">
              {{ selectedFile.name }}
            </p>
            <p v-else class="text-xs text-gray-400">
              Glisser-déposer ou <span class="font-bold text-primary">cliquer</span> pour sélectionner
            </p>
            <p class="mt-1 text-[10px] text-gray-400">PDF, PNG, JPG — max 20 Mo</p>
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
            :disabled="uploading || !selectedFile || !form.title"
          >
            Soumettre
          </UButton>
        </div>
      </form>
    </div>
  </UModal>
</template>

<script setup lang="ts">
import type { Election } from '~/composables/useElections';

const props = defineProps<{
  modelValue: boolean;
  elections?: Election[];
}>();
const emit = defineEmits<{
  (e: "update:modelValue", val: boolean): void;
  (e: "success"): void;
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const elections = computed(() => props.elections || []);

const form = reactive({
  title: "",
  election_id: "",
  description: "",
});

const selectedFile = ref<File | null>(null);
const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const errorMsg = ref("");
const successMsg = ref("");

const onFileChange = (e: Event) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (f) selectedFile.value = f;
};

const onDrop = (e: DragEvent) => {
  const f = e.dataTransfer?.files?.[0];
  if (f) selectedFile.value = f;
};

const resetForm = () => {
  form.title = "";
  form.election_id = "";
  form.description = "";
  selectedFile.value = null;
  if (fileInput.value) fileInput.value.value = "";
};

const handleUpload = async () => {
  if (!selectedFile.value || !form.title) return;

  errorMsg.value = "";
  successMsg.value = "";
  uploading.value = true;

  try {
    const fd = new FormData();
    fd.append("title", form.title);
    fd.append("file", selectedFile.value);
    if (form.election_id) fd.append("election_id", form.election_id);
    if (form.description) fd.append("description", form.description);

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
