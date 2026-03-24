<script setup lang="ts">
// Redirect permanent vers /:slugElection/candidats
// Sert les bookmarks et liens externes vers /candidats
const { activeElectionSlug } = useActiveElection();
const target = activeElectionSlug.value
  ? `/${activeElectionSlug.value}/candidats`
  : '/elections';
await navigateTo(target, { redirectCode: 301, replace: true });
</script>
