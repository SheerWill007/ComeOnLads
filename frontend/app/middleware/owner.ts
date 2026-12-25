export default defineNuxtRouteMiddleware(async (to) => {
  const { signedIn } = await useRequestFetch()<{ signedIn: boolean }>('/api/auth/me').catch(
    () => ({ signedIn: false }),
  )
  if (!signedIn) return navigateTo({ path: '/login', query: { next: to.fullPath } })
})
