export default defineNuxtPlugin(() => {
  const { umamiUrl } = useRuntimeConfig().public

  if (!umamiUrl) return

  useHead({
    script: [
      {
        src: `${umamiUrl}/script.js`,
        async: true,
        defer: true,
        'data-website-id': 'f6317adf-58f0-428f-9686-70ce4e744b27',
      },
    ],
  })
})
