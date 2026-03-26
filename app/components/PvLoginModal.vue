<template>
  <UModal v-model="isOpen" :ui="{ width: 'sm:max-w-md' }">
    <div class="p-6">
      <div class="mb-6 text-center">
        <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <UIcon name="i-heroicons-lock-closed" class="h-6 w-6 text-primary" />
        </div>
        <h2 class="text-lg font-black uppercase tracking-tight text-gray-900 dark:text-white">Connexion</h2>
        <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Connectez-vous pour uploader des PVs</p>
      </div>

      <!-- État bloqué -->
      <div v-if="lockedUntil" class="rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 p-4 text-center">
        <UIcon name="i-heroicons-shield-exclamation" class="mx-auto mb-2 h-8 w-8 text-orange-500" />
        <p class="text-sm font-bold text-orange-800 dark:text-orange-200">Accès temporairement bloqué</p>
        <p class="mt-1 text-xs text-orange-600 dark:text-orange-400">
          Trop de tentatives échouées. Réessayez dans
          <span class="font-bold tabular-nums">{{ countdownDisplay }}</span>.
        </p>
      </div>

      <!-- Formulaire -->
      <form v-else class="space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Email
          </label>
          <input
            v-model="email"
            type="email"
            required
            autocomplete="email"
            placeholder="votre@email.com"
            :disabled="loading"
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/10 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 disabled:opacity-50"
          />
        </div>

        <div>
          <label class="mb-1 block text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
            Mot de passe
          </label>
          <input
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            placeholder="••••••••"
            :disabled="loading"
            class="block w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/10 px-4 py-2.5 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 disabled:opacity-50"
          />
        </div>

        <!-- Message d'erreur -->
        <div
          v-if="errorMsg"
          class="rounded-xl px-4 py-3 text-xs font-medium"
          :class="errorSeverity === 'warning'
            ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300'
            : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'"
        >
          {{ errorMsg }}
        </div>

        <UButton
          type="submit"
          block
          color="primary"
          :loading="loading"
          :disabled="loading"
          class="font-black uppercase tracking-widest"
        >
          Se connecter
        </UButton>
      </form>
    </div>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{
  (e: "update:modelValue", val: boolean): void;
  (e: "success"): void;
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

const { login } = useAuth();

const email = ref("");
const password = ref("");
const loading = ref(false);
const errorMsg = ref("");
const errorSeverity = ref<"error" | "warning">("error");

// --- Lockout côté client ---
const lockedUntil = ref<number | null>(null);
const secondsLeft = ref(0);
let countdownInterval: ReturnType<typeof setInterval> | null = null;

const countdownDisplay = computed(() => {
  const m = Math.floor(secondsLeft.value / 60);
  const s = secondsLeft.value % 60;
  return m > 0
    ? `${m} min ${s.toString().padStart(2, "0")} s`
    : `${s} s`;
});

const startLockout = (minutes: number) => {
  const ms = minutes * 60 * 1000;
  lockedUntil.value = Date.now() + ms;
  secondsLeft.value = minutes * 60;

  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    secondsLeft.value--;
    if (secondsLeft.value <= 0) {
      clearInterval(countdownInterval!);
      countdownInterval = null;
      lockedUntil.value = null;
      errorMsg.value = "";
    }
  }, 1000);
};

onUnmounted(() => {
  if (countdownInterval) clearInterval(countdownInterval);
});

// Extraire les minutes depuis le message d'erreur du serveur
const extractMinutes = (msg: string): number => {
  const match = msg.match(/(\d+)\s*minute/);
  return match ? parseInt(match[1]) : 15;
};

const handleLogin = async () => {
  if (lockedUntil.value) return;
  errorMsg.value = "";
  errorSeverity.value = "error";
  loading.value = true;

  try {
    await login(email.value, password.value);
    email.value = "";
    password.value = "";
    isOpen.value = false;
    emit("success");
  } catch (err: any) {
    const status = err?.status ?? err?.statusCode ?? err?.data?.statusCode;
    const msg: string = err?.data?.message || "Email ou mot de passe incorrect";

    if (status === 429) {
      // Bloqué par le serveur
      const minutes = extractMinutes(msg);
      startLockout(minutes);
    } else {
      // Tentative échouée avec tentatives restantes
      errorSeverity.value = msg.includes("Dernière tentative") ? "warning" : "error";
      errorMsg.value = msg;
    }
  } finally {
    loading.value = false;
  }
};
</script>
