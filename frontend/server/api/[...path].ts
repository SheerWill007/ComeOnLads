// Forwards every /api/* request to the Nest backend.
export default defineEventHandler((event) => {
  const { apiUrl } = useRuntimeConfig(event)
  return proxyRequest(event, apiUrl.replace(/\/$/, '') + event.path)
})
