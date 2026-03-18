<template>
  <div class="relative w-full" style="padding-bottom: 56.25%">
    <!-- Frame extraite -->
    <img
      v-if="thumbnailUrl"
      :src="thumbnailUrl"
      class="absolute inset-0 w-full h-full object-cover"
      aria-hidden="true"
    />
    <!-- Gradient fallback pendant le chargement -->
    <div
      class="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 transition-opacity duration-300"
      :class="thumbnailUrl ? 'opacity-0' : 'opacity-100'"
    />
    <!-- Vidéo cachée pour extraction de frame -->
    <video
      ref="videoRef"
      :src="src"
      class="hidden"
      muted
      playsinline
      preload="metadata"
      @loadedmetadata="onLoaded"
      @seeked="onSeeked"
      @error="onError"
    />
    <!-- Play button overlay -->
    <div class="absolute inset-0 flex items-center justify-center">
      <div
        class="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-white transition-all duration-200"
        :class="thumbnailUrl ? 'bg-white/80' : 'bg-white/90'"
      >
        <UIcon name="i-heroicons-play" class="w-6 h-6 text-gray-900 translate-x-0.5" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ src: string }>()

const videoRef = ref<HTMLVideoElement | null>(null)
const thumbnailUrl = ref<string | null>(null)

const onLoaded = () => {
  const video = videoRef.value
  if (!video) return
  const duration = video.duration
  // Seek à 10% de la durée, entre 0.1s et 2s
  const seekTo = isFinite(duration) && duration > 0
    ? Math.min(Math.max(duration * 0.1, 0.1), 2)
    : 0.1
  video.currentTime = seekTo
}

const onSeeked = () => {
  const video = videoRef.value
  if (!video || !video.videoWidth) return
  try {
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    thumbnailUrl.value = canvas.toDataURL('image/jpeg', 0.75)
  } catch {
    // Canvas tainted ou autre erreur → garder le fallback gradient
  }
}

const onError = () => {
  // Garder le fallback gradient silencieusement
}
</script>
