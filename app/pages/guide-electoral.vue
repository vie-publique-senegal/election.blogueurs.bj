<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 pb-20">
    <div class="hidden md:block max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <UBreadcrumb
        :links="[
          { label: 'Accueil', to: '/', icon: 'i-heroicons-home' },
          { label: 'Guide Électoral' },
        ]"
        class="text-xs"
      />
    </div>

    <!-- Hero -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6 text-center space-y-3">
      <h1 class="text-3xl sm:text-4xl font-black tracking-tighter text-gray-900 dark:text-white">Guide Électoral</h1>
      <p class="text-sm text-gray-500 font-medium max-w-xl mx-auto">Tout savoir sur le processus électoral au Bénin : inscription, vote, système de scrutin et institutions.</p>
    </div>

    <!-- Tabs -->
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 sticky top-0 z-30 bg-gray-50 dark:bg-gray-950 md:relative md:z-auto md:bg-transparent dark:md:bg-transparent">
      <UTabs :items="tabs" class="w-full">
        <template #default="{ item, selected }">
          <div class="flex items-center gap-2 relative truncate">
            <UIcon :name="item.iconName" class="w-4 h-4 shrink-0" />
            <span class="truncate text-xs font-bold uppercase tracking-widest">{{ item.label }}</span>
            <span v-if="selected" class="absolute -right-4 w-2 h-2 rounded-full bg-primary" />
          </div>
        </template>

        <!-- Tab 1: Guide textuel -->
        <template #guide>
          <div class="py-6 max-w-3xl mx-auto">
            <UAccordion :items="guideAccordion" multiple>
              <template #default="{ item, open }">
                <UButton
                  variant="ghost"
                  color="gray"
                  class="w-full border-b border-gray-100 dark:border-gray-800 rounded-none px-0 py-4"
                >
                  <div class="flex items-center gap-3 w-full">
                    <UIcon :name="item.icon" class="w-5 h-5 text-primary shrink-0" />
                    <span class="text-sm font-bold text-gray-900 dark:text-white text-left flex-1">{{ item.label }}</span>
                    <UIcon
                      name="i-heroicons-chevron-down"
                      class="w-4 h-4 text-gray-400 transition-transform duration-200 shrink-0"
                      :class="{ 'rotate-180': open }"
                    />
                  </div>
                </UButton>
              </template>

              <template #processus>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <p>Le Bénin est une république démocratique où le Président de la République est élu au suffrage universel direct pour un mandat de <strong>cinq ans</strong>, renouvelable une seule fois.</p>
                </div>
              </template>

              <template #conditions>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <p>Pour voter à l'élection présidentielle au Bénin, vous devez :</p>
                  <ul>
                    <li>Être de nationalité béninoise</li>
                    <li>Être âgé d'au moins 18 ans le jour du scrutin</li>
                    <li>Jouir de vos droits civils et politiques</li>
                    <li>Être inscrit sur la Liste Électorale Permanente Informatisée (LEPI)</li>
                  </ul>
                </div>
              </template>

              <template #verification>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <ol>
                    <li>Rendez-vous sur le site officiel de la CENA</li>
                    <li>Saisissez vos informations personnelles</li>
                    <li>Vérifiez que vos données sont correctes</li>
                    <li>En cas d'erreur, effectuez une réclamation auprès de votre bureau de vote</li>
                  </ol>
                </div>
              </template>

              <template #jour-vote>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <h4>Ce qu'il faut apporter</h4>
                  <ul>
                    <li>Votre carte d'électeur ou une pièce d'identité valide</li>
                    <li>Votre carte nationale d'identité en cours de validité</li>
                  </ul>
                  <h4>Le déroulement du vote</h4>
                  <ol>
                    <li><strong>Présentation</strong> : Présentez-vous à votre bureau de vote</li>
                    <li><strong>Identification</strong> : Présentez votre pièce d'identité aux assesseurs</li>
                    <li><strong>Enveloppe et bulletins</strong> : Récupérez l'enveloppe et les bulletins de vote</li>
                    <li><strong>Isoloir</strong> : Rendez-vous dans l'isoloir pour faire votre choix en toute confidentialité</li>
                    <li><strong>Vote</strong> : Glissez votre enveloppe dans l'urne</li>
                    <li><strong>Émargement</strong> : Signez la liste d'émargement</li>
                    <li><strong>Encre indélébile</strong> : Trempez votre doigt dans l'encre indélébile</li>
                  </ol>
                  <p><strong>Horaires :</strong> Les bureaux de vote sont généralement ouverts de <strong>7h00 à 16h00</strong>.</p>
                </div>
              </template>

              <template #scrutin>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <p>L'élection présidentielle se déroule en un ou deux tours :</p>
                  <ul>
                    <li><strong>Premier tour</strong> : Si un candidat obtient plus de 50% des suffrages exprimés, il est élu</li>
                    <li><strong>Second tour</strong> : Si aucun candidat n'obtient la majorité absolue, un second tour est organisé entre les deux candidats arrivés en tête</li>
                  </ul>
                  <h4>Le ticket présidentiel</h4>
                  <p>Depuis la réforme constitutionnelle, les candidats se présentent en <strong>binôme</strong> (Président et Vice-Président). Le vote porte sur le ticket et non sur un candidat individuel.</p>
                </div>
              </template>

              <template #institutions>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <h4>CENA — Commission Électorale Nationale Autonome</h4>
                  <p>La CENA est l'organe chargé de l'organisation et de la supervision des élections au Bénin. Elle est indépendante du gouvernement.</p>
                  <h4>Cour Constitutionnelle</h4>
                  <p>La Cour Constitutionnelle veille à la régularité du scrutin et proclame les résultats définitifs de l'élection.</p>
                </div>
              </template>

              <template #calendrier>
                <div class="px-1 py-4">
                  <div class="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                    <table class="w-full text-sm">
                      <thead class="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th class="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-gray-500">Étape</th>
                          <th class="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest text-gray-500">Période</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
                        <tr v-for="row in calendarData" :key="row.step" class="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          <td class="px-4 py-3 text-xs font-semibold text-gray-900 dark:text-white">{{ row.step }}</td>
                          <td class="px-4 py-3 text-xs text-gray-500">{{ row.period }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </template>

              <template #droits>
                <div class="prose prose-sm prose-gray dark:prose-invert max-w-none px-1 py-4">
                  <ul>
                    <li><strong>Secret du vote</strong> : Votre choix est strictement confidentiel</li>
                    <li><strong>Liberté de vote</strong> : Personne ne peut vous contraindre à voter pour un candidat</li>
                    <li><strong>Observation</strong> : Les opérations de vote sont supervisées par des observateurs</li>
                    <li><strong>Recours</strong> : Vous pouvez contester les résultats si vous constatez des irrégularités</li>
                  </ul>
                </div>
              </template>
            </UAccordion>
          </div>
        </template>

        <!-- Tab 2: Images / Illustrations -->
        <template #images>
          <div class="py-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                v-for="card in imageCards"
                :key="card.title"
                class="group rounded-2xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div class="h-40 bg-gradient-to-br overflow-hidden flex items-center justify-center" :class="card.gradient">
                  <UIcon :name="card.icon" class="w-16 h-16 text-white/80 group-hover:scale-110 transition-transform duration-300" />
                </div>
                <div class="p-4 space-y-1.5">
                  <h4 class="text-sm font-bold text-gray-900 dark:text-white">{{ card.title }}</h4>
                  <p class="text-xs text-gray-500 leading-relaxed">{{ card.description }}</p>
                </div>
              </div>
            </div>
            <p class="text-center text-xs text-gray-400 mt-8 font-medium">
              Les illustrations détaillées seront ajoutées prochainement.
            </p>
          </div>
        </template>

        <!-- Tab 3: Vidéos -->
        <template #videos>
          <div class="py-6">
            <div class="flex flex-col items-center justify-center py-16 space-y-4">
              <div class="h-20 w-20 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <UIcon name="i-heroicons-video-camera" class="w-10 h-10 text-gray-300 dark:text-gray-600" />
              </div>
              <h3 class="text-lg font-bold text-gray-900 dark:text-white">Vidéos à venir</h3>
              <p class="text-sm text-gray-500 max-w-md text-center">Des vidéos explicatives sur le processus électoral seront disponibles prochainement.</p>
            </div>
          </div>
        </template>
      </UTabs>
    </div>
  </div>
</template>

<script setup lang="ts">
const tabs = [
  { label: 'Guide', slot: 'guide', iconName: 'i-heroicons-book-open' },
  { label: 'Images', slot: 'images', iconName: 'i-heroicons-photo' },
  { label: 'Vidéos', slot: 'videos', iconName: 'i-heroicons-video-camera' },
]

const guideAccordion = [
  { label: 'Le processus électoral', slot: 'processus', icon: 'i-heroicons-flag' },
  { label: 'Conditions pour être électeur', slot: 'conditions', icon: 'i-heroicons-identification' },
  { label: 'Comment vérifier votre inscription', slot: 'verification', icon: 'i-heroicons-magnifying-glass' },
  { label: 'Le jour du vote', slot: 'jour-vote', icon: 'i-heroicons-calendar-days' },
  { label: 'Le système de scrutin', slot: 'scrutin', icon: 'i-heroicons-scale' },
  { label: 'Les institutions électorales', slot: 'institutions', icon: 'i-heroicons-building-library' },
  { label: 'Calendrier électoral', slot: 'calendrier', icon: 'i-heroicons-clock' },
  { label: 'Vos droits en tant qu\'électeur', slot: 'droits', icon: 'i-heroicons-shield-check' },
]

const calendarData = [
  { step: 'Inscription sur la LEPI', period: 'En continu' },
  { step: 'Dépôt des candidatures', period: 'Fixé par décret' },
  { step: 'Campagne électorale', period: '15 jours avant le scrutin' },
  { step: 'Premier tour', period: 'Date fixée par décret' },
  { step: 'Second tour (si nécessaire)', period: '15 jours après le 1er tour' },
  { step: 'Proclamation des résultats', period: 'Sous 10 jours' },
]

const imageCards = [
  { title: 'Inscription sur la LEPI', description: 'Vérifiez votre inscription sur la liste électorale permanente.', icon: 'i-heroicons-identification', gradient: 'from-blue-500 to-blue-600' },
  { title: 'Le jour du vote', description: 'Les étapes à suivre pour exercer votre droit de vote.', icon: 'i-heroicons-hand-raised', gradient: 'from-green-500 to-emerald-600' },
  { title: 'L\'isoloir', description: 'Votre choix est secret et confidentiel.', icon: 'i-heroicons-lock-closed', gradient: 'from-purple-500 to-violet-600' },
  { title: 'Le ticket présidentiel', description: 'Comprendre le système de binôme Président/Vice-Président.', icon: 'i-heroicons-user-group', gradient: 'from-orange-500 to-red-500' },
  { title: 'Le dépouillement', description: 'Comment sont comptés et vérifiés les bulletins de vote.', icon: 'i-heroicons-calculator', gradient: 'from-cyan-500 to-teal-600' },
  { title: 'Les résultats', description: 'Proclamation officielle par la Cour Constitutionnelle.', icon: 'i-heroicons-trophy', gradient: 'from-amber-500 to-yellow-600' },
]

useSeoMeta({
  title: 'Guide Électoral — Élections Bénin 2026',
  description: 'Tout savoir sur le processus électoral au Bénin : inscription, vote, système de scrutin et institutions.',
  ogTitle: 'Guide Électoral — Élections Bénin 2026',
})
</script>
