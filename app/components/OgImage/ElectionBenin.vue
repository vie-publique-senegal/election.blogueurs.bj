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
    <!-- Bande drapeau Bénin (plus large + badge site) -->
    <div :style="{ display: 'flex', flexDirection: 'row', alignItems: 'center', marginBottom: '52px', gap: '0' }">
      <div :style="{ width: '14px', height: '56px', background: '#008751', marginRight: '6px', borderRadius: '6px' }" />
      <div :style="{ width: '14px', height: '56px', background: '#FCD116', marginRight: '6px', borderRadius: '6px' }" />
      <div :style="{ width: '14px', height: '56px', background: '#E8112D', borderRadius: '6px', marginRight: '28px' }" />
      <!-- Badge site -->
      <div
        :style="{
          display: 'flex',
          alignItems: 'center',
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '999px',
          padding: '8px 20px',
        }"
      >
        <div :style="{ fontSize: '15px', fontWeight: '700', color: 'rgba(255,255,255,0.6)', letterSpacing: '1px' }">
          election.blogueurs.bj
        </div>
      </div>
    </div>

    <!-- Label (type page : Élection, Candidat, Actualité…) -->
    <div
      :style="{
        display: 'flex',
        fontSize: '17px',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: '5px',
        color: '#FCD116',
        marginBottom: '20px',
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
        maxWidth: '900px',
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
        paddingTop: '24px',
        borderTop: '1px solid rgba(255,255,255,0.15)',
      }"
    >
      <!-- Drapeau Bénin miniature -->
      <div :style="{ display: 'flex', alignItems: 'center', gap: '8px' }">
        <div :style="{ display: 'flex', gap: '3px' }">
          <div :style="{ width: '6px', height: '22px', background: '#008751', borderRadius: '3px' }" />
          <div :style="{ width: '6px', height: '22px', background: '#FCD116', borderRadius: '3px' }" />
          <div :style="{ width: '6px', height: '22px', background: '#E8112D', borderRadius: '3px' }" />
        </div>
        <div :style="{ display: 'flex', fontSize: '16px', fontWeight: '700', color: 'rgba(255,255,255,0.5)' }">
          Bénin 2026
        </div>
      </div>
      <div v-if="meta" :style="{ display: 'flex', fontSize: '16px', color: 'rgba(255,255,255,0.35)' }">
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
