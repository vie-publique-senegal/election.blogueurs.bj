<template>
  <div class="min-h-screen bg-background font-body text-foreground selection:bg-primary/30 selection:text-primary transition-colors duration-500 [overflow-x:clip]">
    <!-- Skip navigation links for accessibility -->
    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-white focus:text-primary focus:rounded-lg focus:shadow-xl focus:outline-none">Passer au contenu</a>

    <!-- Top Navigation -->
    <header class="sticky top-0 z-50 transition-all duration-300 backdrop-blur-3xl bg-background/70 border-b border-border shadow-sm">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex h-20 items-center justify-between">
          <div class="flex items-center gap-1.5 group">
            <NuxtLink to="/" class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary shadow-lg transition-transform group-hover:scale-105 shrink-0">
              <img src="/images/logo-abb.png" alt="Elections Bénin Logo" class="h-8 w-8 object-contain brightness-0 invert" />
            </NuxtLink>
            <div class="hidden sm:flex flex-col">
              <span class="text-sm font-black tracking-tighter text-gray-900 dark:text-white uppercase leading-none">Guide Électoral</span>
              <span class="text-[9px] font-bold tracking-[0.2em] text-primary uppercase leading-none mt-1">République du Bénin</span>
            </div>
          </div>
          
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
            <ThemeToggle class="p-2 transition-transform hover:rotate-12" />
          </div>
        </div>
      </div>
    </header>

    <main id="main-content" class="relative z-10 min-h-[calc(100vh-80px-400px)] pb-16 lg:pb-0">
      <slot />
    </main>

    <!-- Footer Inspired by premium designs -->
    <footer class="bg-gray-50 dark:bg-gray-900 border-t border-border mt-24">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 gap-12 lg:grid-cols-4">
          <!-- Mission -->
          <div class="space-y-6 lg:col-span-1">
            <div class="flex items-center gap-2 group">
              <NuxtLink to="/" class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary shadow-lg transition-transform group-hover:scale-110">
                <img src="/images/logo-abb.png" alt="Logo ABB" class="h-7 w-7 object-contain brightness-0 invert" />
              </NuxtLink>
              <div class="flex flex-col">
                <span class="text-sm font-black tracking-tighter text-gray-900 dark:text-white uppercase leading-none">ABB</span>
                <span class="text-[8px] font-bold tracking-[0.15em] text-primary uppercase leading-none mt-1">Guide Officiel</span>
              </div>
            </div>
            <p class="text-xs font-medium leading-relaxed text-gray-500 dark:text-gray-400 max-w-xs uppercase tracking-wider">
              Une plateforme citoyenne dédiée à l'information éclairée pour le renforcement de la démocratie au Bénin.
            </p>
            <div class="flex gap-4">
              <a v-for="social in socialLinks" :key="social.icon" :href="social.href" class="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-sm text-gray-400 hover:text-primary hover:border-primary/30 transition-all duration-300">
                <UIcon :name="social.icon" class="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <!-- Column Links -->
          <div v-for="col in footerLinks" :key="col.title" class="space-y-6">
            <h4 class="text-[10px] font-black text-gray-900 dark:text-white uppercase tracking-[0.25em] relative">
              {{ col.title }}
              <span class="absolute -bottom-1 left-0 h-0.5 w-4 bg-primary rounded-full" />
            </h4>
            <ul class="space-y-3">
              <li v-for="link in col.links" :key="link.text">
                <NuxtLink :to="link.to" class="text-[11px] font-bold text-gray-500 hover:text-primary dark:text-gray-400 transition-all duration-300 uppercase tracking-widest hover:pl-1 flex items-center gap-2">
                  <div class="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-700" />
                  {{ link.text }}
                </NuxtLink>
              </li>
            </ul>
          </div>
          
          <!-- Newsletter -->
          <div class="space-y-6">
            <h4 class="text-[10px] font-black text-gray-900 dark:text-white uppercase tracking-[0.25em] relative text-balance">
              Restez Informé
              <span class="absolute -bottom-1 left-0 h-0.5 w-4 bg-primary rounded-full" />
            </h4>
            <div class="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-xl backdrop-blur-xl relative overflow-hidden group">
               <div class="absolute -top-12 -right-12 h-24 w-24 bg-primary/5 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
               <p class="text-[10px] font-bold text-gray-500 dark:text-gray-400 leading-relaxed uppercase tracking-widest mb-4">Abonnez-vous à nos alertes électorales officielles.</p>
               <div class="flex gap-2">
                 <UInput size="sm" placeholder="Email" class="flex-1 rounded-xl focus:ring-primary shadow-sm" />
                 <UButton size="sm" color="primary" class="rounded-xl px-4 py-2 hover:scale-105 transition-transform shadow-lg shadow-primary/20">
                   <UIcon name="i-heroicons-paper-airplane" class="h-4 w-4" />
                 </UButton>
               </div>
            </div>
          </div>
        </div>
        
        <div class="mt-16 pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p class="text-[10px] font-bold text-gray-400 uppercase tracking-widest uppercase">
            © {{ new Date().getFullYear() }} <span class="text-primary">Elections Bénin</span>. Tous droits réservés.
          </p>
          <div class="flex gap-8">
            <NuxtLink to="/mentions-legales" class="text-[9px] font-black text-gray-400 hover:text-primary transition-colors uppercase tracking-[0.15em]">Mentions Légales</NuxtLink>
            <NuxtLink to="/confidentialite" class="text-[9px] font-black text-gray-400 hover:text-primary transition-colors uppercase tracking-[0.15em]">Confidentialité</NuxtLink>
          </div>
        </div>
      </div>
    </footer>
    
    <!-- Toast notifications -->
    <UNotifications />

    <!-- Mobile bottom navbar -->
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const navLinks = [
  { text: 'Accueil', to: '/' },
  { text: 'Élections', to: '/elections' },
  { text: 'Actualités', to: '/actualites' },
  { text: 'Documents', to: '/documents' },
];

const socialLinks = [
  { icon: 'i-simple-icons-x', href: 'https://x.com/ab_benin' },
  { icon: 'i-simple-icons-facebook', href: 'https://www.facebook.com/abbenin' },
  { icon: 'i-simple-icons-instagram', href: 'https://www.instagram.com/ab_benin/' },
];

const footerLinks = [
  {
    title: 'Plateforme',
    links: [
      { text: 'Consultation', to: '/elections' },
      { text: 'Candidats', to: '/candidats' },
      { text: 'Partis Politiques', to: '/partis' },
    ]
  },
  {
    title: 'Ressources',
    links: [
      { text: 'Actualités', to: '/actualites' },
      { text: 'Communiqués', to: '/documents' },
      { text: 'Guide Électeur', to: '/guide' },
    ]
  }
];
</script>
