<template>
  <div class="relative overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800/50 p-8 sm:p-12 border border-gray-200 dark:border-gray-700 shadow-xl backdrop-blur-xl group">
    <!-- Background Motif -->
    <div class="absolute inset-0 z-0 opacity-5 dark:opacity-10 transition-opacity group-hover:opacity-10 dark:group-hover:opacity-20 duration-700">
      <div class="h-full w-full bg-[radial-gradient(#008751_1px,transparent_1px)] [background-size:20px_20px]" />
    </div>

    <!-- Content -->
    <div class="relative z-10 flex flex-col items-center justify-center text-center space-y-8 max-w-2xl mx-auto">
      <div class="relative">
        <div class="absolute -inset-4 rounded-full bg-primary/20 blur-2xl animate-pulse" />
        <div class="relative flex h-24 w-24 items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow-2xl border-4 border-primary ring-8 ring-primary/10 group-hover:scale-110 transition-transform duration-500">
          <UIcon name="i-heroicons-map" class="h-12 w-12 text-primary animate-float" />
        </div>
      </div>
      
      <div class="space-y-4">
        <h3 class="text-3xl font-black tracking-tight text-gray-900 sm:text-4xl dark:text-white uppercase">
          Carte Électorale Interactiveness
        </h3>
        <p class="text-lg leading-relaxed text-gray-500 dark:text-gray-400 font-medium">
          Notre module de visualisation cartographique est actuellement 
          <span class="text-primary font-bold px-2 py-0.5 rounded-lg bg-primary/10">en construction</span>.
          Revenez bientôt pour explorer les résultats par département et commune.
        </p>
      </div>

      <!-- Action items -->
      <div class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-gray-700 to-transparent" />
      
      <div class="flex flex-wrap items-center justify-center gap-6">
        <div class="flex items-center gap-2 group/item">
          <div class="h-2 w-2 rounded-full bg-primary/40 group-hover/item:bg-primary transition-colors" />
          <span class="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover/item:text-primary transition-colors">Données nationales</span>
        </div>
        <div class="flex items-center gap-2 group/item">
          <div class="h-2 w-2 rounded-full bg-primary/40 group-hover/item:bg-primary transition-colors" />
          <span class="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover/item:text-primary transition-colors">Résultats par commune</span>
        </div>
        <div class="flex items-center gap-2 group/item">
          <div class="h-2 w-2 rounded-full bg-primary/40 group-hover/item:bg-primary transition-colors" />
          <span class="text-xs font-bold uppercase tracking-widest text-gray-400 group-hover/item:text-primary transition-colors">Taux de participation</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes float {
  0% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-5px) rotate(2deg); }
  100% { transform: translateY(0px) rotate(0deg); }
}
.animate-float {
  animation: float 4s ease-in-out infinite;
}
</style>
