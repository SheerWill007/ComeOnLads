/**
 * Loads what a page shows. An address that doesn't exist is a 404. One that has
 * moved sends visitors on for good, and is undefined here while that happens.
 */
export async function usePage<T extends object>(url: string) {
  const nuxtApp = useNuxtApp()
  const { data, error } = await useFetch(url)
  const found = data.value as T | Moved | null | undefined
  if (!found) {
    throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })
  }
  if ('movedTo' in found) {
    const to = found.movedTo
    await nuxtApp.runWithContext(() => navigateTo(to, { redirectCode: 301, replace: true }))
    return shallowRef<T>()
  }
  return shallowRef<T | undefined>(found)
}
