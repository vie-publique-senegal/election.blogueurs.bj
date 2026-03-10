<template>
  <NuxtImg
    v-if="src"
    :provider="provider"
    :src="imageSrc"
    :alt="alt"
    :width="width"
    :height="height"
    :sizes="sizes"
    :loading="loading"
    :class="imageClass"
    :placeholder="placeholder"
    :quality="quality"
    :fetchpriority="fetchPriority"
    @error="handleError"
  />
  <img
    v-else
    :src="fallbackSrc"
    :alt="alt"
    :class="imageClass"
    :loading="loading"
  />
</template>

<script setup lang="ts">
interface Props {
  src?: string | null;
  alt?: string;
  width?: number | string;
  height?: number | string;
  sizes?: string;
  loading?: "lazy" | "eager";
  fetchpriority?: "high" | "low" | "auto";
  class?: string;
  placeholder?: string | number[] | boolean;
  quality?: number;
  fallback?: string;
  useProxy?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  alt: "Image",
  loading: "lazy",
  fetchpriority: undefined,
  fallback: "/images/logo-abb.png",
  useProxy: true,
  quality: undefined,
});

// Déterminer si on utilise le proxy ou l'URL directe
const provider = computed(() => {
  if (!props.useProxy || props.src?.startsWith("http")) {
    return undefined;
  }
  return "cms";
});

// Transformer le src si nécessaire
const imageSrc = computed(() => {
  if (!props.src) return "";

  if (props.useProxy && !props.src.startsWith("http")) {
    if (props.quality) {
      return `${props.src}?quality=${props.quality}`;
    }
    return props.src;
  }

  return props.src;
});

const imageClass = computed(() => props.class);
const fallbackSrc = computed(() => props.fallback);

const fetchPriority = computed(() => {
  if (props.fetchpriority) {
    return props.fetchpriority;
  }
  if (props.loading === "eager") {
    return "high";
  }
  return undefined;
});

const handleError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  if (img && props.fallback) {
    img.src = props.fallback;
  }
};
</script>
