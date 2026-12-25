const KEY = 'lads-sorted'

/** What this visitor has ticked off. It stays in their browser and is never sent anywhere. */
export function useSorted() {
  const sorted = useState<string[]>(KEY, () => [])

  onMounted(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      if (Array.isArray(saved)) sorted.value = saved
    } catch {
      // Storage is blocked or unreadable: ticks just won't be remembered.
    }
  })

  function toggle(slug: string) {
    sorted.value = sorted.value.includes(slug)
      ? sorted.value.filter((other) => other !== slug)
      : [...sorted.value, slug]
    try {
      localStorage.setItem(KEY, JSON.stringify(sorted.value))
    } catch {
      // As above.
    }
  }

  return { isSorted: (slug: string) => sorted.value.includes(slug), toggle }
}
