<template>
  <div class="min-h-screen bg-background font-body text-foreground selection:bg-primary/30 selection:text-primary transition-colors duration-500 [overflow-x:clip]">
    <NuxtLoadingIndicator :height="3" color="var(--primary)" />
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-white focus:text-primary focus:rounded-lg focus:shadow-xl focus:outline-none">Passer au contenu</a>
    <header class="sticky top-0 z-50 transition-all duration-300 backdrop-blur-3xl bg-background/70 border-b border-border shadow-sm">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex h-20 items-center justify-between">
          <NuxtLink to="/" class="flex items-center gap-2 group">
            <NuxtImg src="/images/logo-abb.png" alt="Elections Bénin Logo" width="120" height="48" class="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105 shrink-0 dark:bg-white/95 dark:p-1 dark:rounded-lg" />
            <div class="hidden sm:flex flex-col mt-0.5">
              <span class="text-[13px] sm:text-sm font-black tracking-tight text-gray-900 dark:text-white uppercase leading-none">Election Bénin</span>
              <span class="text-[9px] sm:text-[10px] font-bold tracking-[0.15em] text-primary uppercase leading-none mt-1">2026</span>
            </div>
          </NuxtLink>
          
          <nav class="hidden lg:flex items-center gap-1">
            <template v-for="link in navLinks" :key="link.to">
              <NuxtLink 
                :to="link.to" 
                class="px-4 py-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-primary rounded-lg transition-all duration-300 hover:bg-primary/5 dark:text-gray-400 dark:hover:text-primary relative group"
                active-class="text-primary dark:text-primary bg-primary/5"
              >
                {{ link.text }}
                <span class="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 w-0 bg-primary group-hover:w-4 transition-all duration-300 rounded-full" />
              </NuxtLink>
            </template>
          </nav>
          
          <div class="flex items-center gap-3">
            <ThemeToggle class="p-2" />
          </div>
        </div>
      </div>
    </header>

    <main id="main-content" class="relative min-h-[calc(100vh-80px-400px)] pb-16 lg:pb-0">
      <slot />
    </main>

    <footer class="bg-gray-50 dark:bg-background/70 backdrop-blur-3xl border-t border-border mt-8 z-40 relative">
      <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div class="flex flex-col lg:flex-row lg:justify-between gap-20 lg:gap-8">
          <div class="space-y-4 max-w-sm">
            <div class="flex items-center gap-3 group">
              <NuxtLink to="/" class="flex transition-transform group-hover:scale-110">
                <NuxtImg src="/images/logo-abb.png" alt="Logo ABB" width="120" height="48" class="h-12 w-auto object-contain dark:bg-white/95 dark:p-1 dark:rounded-lg" />
              </NuxtLink>
              <div class="flex flex-col">
                <span class="text-base font-black tracking-tight text-gray-900 dark:text-white uppercase leading-none">ABB</span>
                <span class="text-[9px] font-bold tracking-[0.2em] text-primary uppercase leading-none mt-1.5">Guide Officiel</span>
              </div>
            </div>
            <p class="text-[10px] sm:text-xs font-medium leading-relaxed text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Une plateforme citoyenne dédiée à l'information éclairée pour le renforcement de la démocratie au Bénin.
            </p>
            <div class="flex gap-4">
              <a v-for="social in socialLinks" :key="social.icon" :href="social.href" :aria-label="social.name" target="_blank" rel="noopener noreferrer" :class="[
                'transition-colors duration-300',
                social.icon === 'i-simple-icons-x' && 'text-gray-900 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300',
                social.icon === 'i-simple-icons-facebook' && 'text-blue-600 hover:text-blue-700',
                social.icon === 'i-simple-icons-instagram' && 'text-pink-600 hover:text-pink-700',
              ]">
                <UIcon :name="social.icon" class="h-5 w-5" />
              </a>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-10 lg:gap-16">
            <div v-for="col in footerLinks" :key="col.title" class="space-y-4">
              <h4 class="text-[10px] font-black text-gray-900 dark:text-white uppercase tracking-[0.25em] relative">
                {{ col.title }}
                <span class="absolute -bottom-1 left-0 h-0.5 w-4 bg-primary rounded-full" />
              </h4>
              <ul class="space-y-2">
                <li v-for="link in col.links" :key="link.text">
                  <NuxtLink :to="link.to" class="text-[11px] font-bold text-gray-500 hover:text-primary dark:text-gray-400 transition-all duration-300 uppercase tracking-widest hover:pl-1 flex items-center gap-2">
                    <div class="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-800/10" />
                    {{ link.text }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <div class="mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
          <p class="text-[10px] sm:text-[11px] leading-relaxed text-gray-400 dark:text-gray-500 max-w-4xl">
            Ce site web a été conçu avec le soutien financier du Election Civic Tech Fund de AfricTivistes. Son contenu relève de la seule responsabilité de l'Association des Blogueurs du Bénin et ne reflète pas nécessairement les opinions de AfricTivistes. Ce fonds est mené dans le cadre des projets AHEAD Africa et Digitalise Youth.
          </p>
          <p class="mt-3 text-[10px] sm:text-[11px] leading-relaxed text-gray-500 dark:text-gray-400">
            Cette plateforme est un logiciel libre :
            <a :href="repoUrl" target="_blank" rel="noopener" class="font-bold underline underline-offset-2 hover:text-primary transition-colors">Code source</a>
            ·
            <a :href="`${repoUrl}/blob/master/LICENSE`" target="_blank" rel="license noopener" class="font-bold underline underline-offset-2 hover:text-primary transition-colors">Licence AGPL-3.0</a>
          </p>
        </div>

        <div class="mt-6 pt-6 mb-8 border-t border-gray-100 dark:border-gray-700 flex flex-col md:flex-row md:justify-between md:items-center gap-6 md:gap-4">
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            © {{ new Date().getFullYear() }} <span class="text-primary">Elections Bénin</span>. Tous droits réservés.
          </p>
          <div class="hidden md:flex gap-8">
            <NuxtLink to="https://blogueurs.bj/contact" class="text-[10px] font-black text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors uppercase tracking-[0.15em]">Contact</NuxtLink>
            <NuxtLink to="/a-propos" class="text-[10px] font-black text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors uppercase tracking-[0.15em]">À propos</NuxtLink>
            <NuxtLink to="/confidentialite" class="text-[10px] font-black text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors uppercase tracking-[0.15em]">Confidentialité</NuxtLink>
            <NuxtLink to="/mentions-legales" class="text-[10px] font-black text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors uppercase tracking-[0.15em]">Mentions légales</NuxtLink>
          </div>
        </div>
      </div>
    </footer>
    <UNotifications />
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
import { useElections } from '~/composables/useElections';

// Accès au code source exigé par l'article 13 de l'AGPL-3.0.
// Une version modifiée doit pointer vers son propre dépôt.
const repoUrl = 'https://github.com/vie-publique-senegal/election.blogueurs.bj'

const { isEnabled } = useFeatureFlags()
const { elections } = useElections()
const slugElection = computed(() => elections.value?.[0]?.slug)

const allNavLinks = computed(() => [
  { text: 'Accueil', to: '/', flag: null },
  { text: 'Candidats', to: slugElection.value ? `/${slugElection.value}/candidats` : '/candidats', flag: null },
  { text: 'Carte', to: '/carte-electorale', flag: null },
  { text: 'Guide', to: '/guide-electoral', flag: null },
  { text: 'Actualités', to: '/actualites', flag: null },
  { text: 'Documents', to: '/documents', flag: null },
])

const navLinks = computed(() =>
  allNavLinks.value.filter(link => link.flag === null || isEnabled(link.flag))
)

const socialLinks = [
  { icon: 'i-simple-icons-x', href: 'https://x.com/ab_benin', name: 'X (Twitter)' },
  { icon: 'i-simple-icons-facebook', href: 'https://www.facebook.com/abbenin', name: 'Facebook' },
  { icon: 'i-simple-icons-instagram', href: 'https://www.instagram.com/ab_benin/', name: 'Instagram' },
];

const footerLinks = computed(() => [
  {
    title: 'Plateforme',
    links: [
      { text: 'Elections', to: '/elections' },
      { text: 'Candidats', to: slugElection.value ? `/${slugElection.value}/candidats` : '/candidats' },
      { text: 'Guide Électoral', to: '/guide-electoral' },
      ...(isEnabled('incidents') ? [{ text: 'Signaler un incident', to: '/signalements' }] : [])
    ]
  },
  {
    title: 'Ressources',
    links: [
      { text: 'Actualités', to: '/actualites' },
      { text: 'Documents', to: '/documents' },
      { text: 'À propos', to: '/a-propos' },
      { text: 'Mentions Légales', to: '/mentions-legales' },
      { text: 'Confidentialité', to: '/confidentialite' },
      { text: 'Contact', to: "https://blogueurs.bj/contact" },
    ]
  }
]);
</script>
