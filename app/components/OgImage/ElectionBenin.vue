<!--
  Template OG Image — rendu par nuxt-og-image@5 via Satori
  Contraintes Satori : inline styles uniquement, flexbox, pas de grid ni position absolute
  Dimensions : 1200 × 630px
-->
<template>
  <div
    :style="{
      display: 'flex',
      flexDirection: 'column',
      width: '1200px',
      height: '630px',
      background: 'linear-gradient(140deg, #0b1f3a 0%, #003189 100%)',
      padding: '64px',
      fontFamily: 'sans-serif',
      color: 'white',
    }"
  >
    <!-- Bande drapeau Bénin -->
    <div :style="{ display: 'flex', flexDirection: 'row', marginBottom: '52px' }">
      <div :style="{ width: '10px', height: '52px', background: '#008751', marginRight: '8px', borderRadius: '5px' }" />
      <div :style="{ width: '10px', height: '52px', background: '#FCD116', marginRight: '8px', borderRadius: '5px' }" />
      <div :style="{ width: '10px', height: '52px', background: '#E8112D', borderRadius: '5px' }" />
    </div>

    <!-- Label (type page : Élection, Candidat, Actualité…) -->
    <div
      :style="{
        display: 'flex',
        fontSize: '18px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '5px',
        color: 'rgba(255,255,255,0.45)',
        marginBottom: '18px',
      }"
    >
      {{ label || 'Guide Électoral Bénin' }}
    </div>

    <!-- Titre principal -->
    <div
      :style="{
        display: 'flex',
        flex: '1',
        fontSize: titleFontSize,
        fontWeight: '900',
        lineHeight: '1.1',
        alignItems: 'flex-start',
        color: 'white',
      }"
    >
      {{ title || 'Guide Électoral Bénin 2026' }}
    </div>

    <!-- Pied -->
    <div
      :style="{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '28px',
        borderTop: '1px solid rgba(255,255,255,0.12)',
      }"
    >
      <div :style="{ display: 'flex', fontSize: '20px', fontWeight: '700', color: '#93c5fd' }">
        election.blogueurs.bj
      </div>
      <div v-if="meta" :style="{ display: 'flex', fontSize: '18px', color: 'rgba(255,255,255,0.35)' }">
        {{ meta }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title?: string
  label?: string
  meta?: string
}>()

const titleFontSize = computed(() => {
  const len = (props.title || '').length
  if (len > 80) return '36px'
  if (len > 50) return '48px'
  return '60px'
})
</script>
