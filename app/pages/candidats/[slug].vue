<script setup lang="ts">
// Redirect permanent vers /:slugElection/candidats/:slug
// Sert les bookmarks et liens externes vers /candidats/:slug
const route = useRoute();
const { activeElectionSlug } = useActiveElection();
const candidateSlug = route.params.slug as string;
const target = activeElectionSlug.value
  ? `/${activeElectionSlug.value}/candidats/${candidateSlug}`
  : '/elections';
await navigateTo(target, { redirectCode: 301, replace: true });
</script>
