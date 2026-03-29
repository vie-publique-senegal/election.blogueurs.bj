<template>
  <div class="min-h-screen bg-gray-50 dark:bg-background pb-20">
    <!-- Breadcrumb -->
    <div class="hidden sm:block mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-4">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Signaler un incident' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Sticky Header -->
    <header class="sticky top-20 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-xl shadow-sm dark:border-gray-700 dark:bg-background/90">
      <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-yellow-100 dark:bg-yellow-900/20">
            <UIcon name="i-heroicons-exclamation-triangle" class="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div>
            <h1 class="text-lg font-black text-gray-900 dark:text-white uppercase tracking-tight">
              Signaler un incident
            </h1>
            <p class="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Aidez-nous à assurer l'intégrité du processus électoral
            </p>
          </div>
        </div>
      </div>
    </header>

    <!-- Contenu -->
    <main class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">

      <!-- CTA top -->
      <section class="mb-10 rounded-xl border border-primary/20 bg-primary/5 dark:bg-primary/10 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p class="text-sm text-gray-700 dark:text-gray-300 font-medium text-center sm:text-left">
          Vous avez observé un incident électoral ? Signalez-le maintenant.
        </p>
        <UButton
          size="md"
          color="primary"
          icon="i-heroicons-exclamation-triangle"
          class="shrink-0 font-black uppercase tracking-widest text-white dark:text-white text-xs"
          @click="showModal = true"
        >
          Signaler un incident
        </UButton>
      </section>
      <!-- Introduction -->
      <section class="mb-12">
        <h2 class="mb-4 text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
          Pourquoi signaler ?
        </h2>
        <p class="mb-6 text-base leading-relaxed text-gray-700 dark:text-gray-300">
          Votre contribution est précieuse. En signalant les incidents ou les irrégularités que vous observez durant le
          processus électoral, vous nous aidez à :
        </p>

        <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-background p-6">
          <ol class="space-y-4">
            <li class="flex gap-4">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">1</div>
              <div>
                <h4 class="font-bold text-gray-900 dark:text-white">Améliorer la transparence</h4>
                <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Contribuez à un processus électoral plus transparent en documentant et en signalant les problèmes.
                </p>
              </div>
            </li>
            <li class="flex gap-4">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">2</div>
              <div>
                <h4 class="font-bold text-gray-900 dark:text-white">Renforcer la confiance</h4>
                <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Vos signalements peuvent aider les autorités à renforcer la confiance dans l'intégrité du processus électoral.
                </p>
              </div>
            </li>
            <li class="flex gap-4">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">3</div>
              <div>
                <h4 class="font-bold text-gray-900 dark:text-white">Identifier les problèmes</h4>
                <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Les signalements permettent d'identifier rapidement les irrégularités et de les remonter aux autorités compétentes.
                </p>
              </div>
            </li>
            <li class="flex gap-4">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">4</div>
              <div>
                <h4 class="font-bold text-gray-900 dark:text-white">Assurer la qualité</h4>
                <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  Vos retours peuvent aider les autorités à améliorer continuellement la qualité du processus.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <!-- Types d'incidents -->
      <section class="mb-12">
        <h2 class="mb-4 text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
          Types d'incidents
        </h2>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div class="rounded-lg border-l-4 border-l-blue-500 bg-blue-50 dark:bg-background p-4">
            <h4 class="font-bold text-blue-900 dark:text-white">Problème de dépouillement</h4>
            <p class="mt-1 text-sm text-blue-800 dark:text-gray-300">
              Erreurs dans le comptage des votes, incohérences dans les résultats, etc.
            </p>
          </div>

          <div class="rounded-lg border-l-4 border-l-orange-500 bg-orange-50 dark:bg-background p-4">
            <h4 class="font-bold text-orange-900 dark:text-white">Manque de matériel</h4>
            <p class="mt-1 text-sm text-orange-800 dark:text-gray-300">
              Manque de bulletins de vote, de récépissés, d'équipement électoral, etc.
            </p>
          </div>

          <div class="rounded-lg border-l-4 border-l-red-500 bg-red-50 dark:bg-background p-4">
            <h4 class="font-bold text-red-900 dark:text-white">Problème de sécurité</h4>
            <p class="mt-1 text-sm text-red-800 dark:text-gray-300">
              Menaces, intimidation, vol, tentative de manipulation ou autre incident de sécurité.
            </p>
          </div>

          <div class="rounded-lg border-l-4 border-l-purple-500 bg-purple-50 dark:bg-background p-4">
            <h4 class="font-bold text-purple-900 dark:text-white">Problème de processus</h4>
            <p class="mt-1 text-sm text-purple-800 dark:text-gray-300">
              Non-respect du protocole électoral, étapes manquées, procédures incorrectes, etc.
            </p>
          </div>

          <div class="rounded-lg border-l-4 border-l-green-500 bg-green-50 dark:bg-background p-4">
            <h4 class="font-bold text-green-900 dark:text-white">Problème de documentation</h4>
            <p class="mt-1 text-sm text-green-800 dark:text-gray-300">
              Documentation manquante, mal remplie, ou de mauvaise qualité.
            </p>
          </div>

          <div class="rounded-lg border-l-4 border-l-gray-500 bg-gray-50 dark:bg-background p-4">
            <h4 class="font-bold text-gray-900 dark:text-white">Autre</h4>
            <p class="mt-1 text-sm text-gray-800 dark:text-gray-300">
              Tout autre incident ou irrégularité non couvert par les catégories précédentes.
            </p>
          </div>
        </div>
      </section>

      <!-- Consignes et Confidentialité -->
      <div class="grid gap-6 md:grid-cols-5 mb-12 items-start">
        <!-- Consignes -->
        <section class="md:col-span-3">
          <h2 class="mb-4 text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
            Comment signaler ?
          </h2>

          <div class="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-background p-6">
            <ol class="space-y-4">
              <li class="flex gap-4">
                <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  1
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 dark:text-white">Rassemblez les informations</h4>
                  <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Notez le département, la commune, le bureau, la date et l'heure.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  2
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 dark:text-white">Décrivez l'incident</h4>
                  <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Soyez précis et objectif. Incluez ce qui s'est passé et qui était impliqué.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  3
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 dark:text-white">Ajoutez des preuves (optionnel)</h4>
                  <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Si possible, joignez des explications ou documents de soutien.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                  4
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 dark:text-white">Soumettez le formulaire</h4>
                  <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    Remplissez le formulaire et soumettez votre signalement.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        <!-- Confidentialité -->
        <section class="md:col-span-2 flex flex-col">
          <h2 class="mb-4 text-2xl font-black text-transparent md:text-gray-900 md:dark:text-white uppercase tracking-tight select-none md:select-auto">
            &nbsp;
          </h2>
          <div class="w-full rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-background p-6 flex flex-col justify-center text-center flex-1">
            <div class="flex flex-col items-center gap-4">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 dark:bg-gray-900">
                <UIcon name="i-heroicons-shield-check" class="h-7 w-7 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 class="font-bold text-lg text-blue-900 dark:text-white">Votre confidentialité est protégée</h3>
                <p class="mt-3 text-sm text-blue-800 dark:text-gray-300">
                  Vous pouvez signaler un incident de manière anonyme ou signée selon votre préférence. Si vous choisissez
                  la confidentialité, nous ne partagerons pas vos informations personnelles sans votre consentement.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Bouton d'appel à l'action -->
      <section class="rounded-xl border border-primary/20 bg-primary/5 dark:bg-primary/10 p-4 sm:p-8">
        <div class="flex flex-col items-center justify-center text-center">
          <p class="mb-3 sm:mb-4 text-sm sm:text-base text-gray-700 dark:text-gray-300 font-medium">
            Prêt à contribuer à la transparence électorale ?
          </p>
          <UButton
            size="lg"
            color="primary"
            icon="i-heroicons-exclamation-triangle"
            class="font-black uppercase tracking-wider sm:tracking-widest text-white dark:text-white text-xs sm:text-sm"
            @click="showModal = true"
          >
            Signaler un incident
          </UButton>
        </div>
      </section>
    </main>

    <!-- Modal -->
    <IncidentReportModal v-model="showModal" @success="handleSuccess" />
  </div>
</template>

<script setup lang="ts">
const showModal = ref(false);

const handleSuccess = () => {
  // Optionnel: afficher un toast de succès ou rediriger
  showModal.value = false;
};

useSeoMeta({
  title: "Signaler un incident — Élections Bénin 2026",
  description: "Signalez les incidents électoraux pour contribuer à l'intégrité du processus électoral.",
  ogTitle: "Signaler un incident — Élections Bénin",
  ogDescription:
    "Votre contribution aide à assurer la transparence et l'intégrité des élections.",
  robots: 'noindex, follow',
});
</script>
