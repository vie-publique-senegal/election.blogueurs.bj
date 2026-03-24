<script setup lang="ts">
// Redirect permanent vers /:slugElection/carte-electorale
// Sert les bookmarks et liens externes vers /carte-electorale
const { activeElectionSlug } = useActiveElection();
const target = activeElectionSlug.value
  ? `/${activeElectionSlug.value}/carte-electorale`
  : '/elections';
await navigateTo(target, { redirectCode: 301, replace: true });
</script>
