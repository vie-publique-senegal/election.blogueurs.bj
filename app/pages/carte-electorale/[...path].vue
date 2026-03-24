<script setup lang="ts">
// Redirect permanent vers /:slugElection/carte-electorale/[...path]
// Sert les bookmarks et liens externes vers /carte-electorale/**
const route = useRoute();
const { activeElectionSlug } = useActiveElection();
const suffix = (route.params.path as string[]).join('/');
const target = activeElectionSlug.value
  ? `/${activeElectionSlug.value}/carte-electorale${suffix ? `/${suffix}` : ''}`
  : '/elections';
await navigateTo(target, { redirectCode: 301, replace: true });
</script>
