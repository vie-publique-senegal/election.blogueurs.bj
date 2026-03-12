export default defineNuxtRouteMiddleware((to) => {
  const { maintenanceMode } = useRuntimeConfig().public;

  if (maintenanceMode && to.path !== '/maintenance') {
    return navigateTo('/maintenance');
  }

  if (!maintenanceMode && to.path === '/maintenance') {
    return navigateTo('/');
  }
});
