export interface Sealed {
  path: string
  title: string
}
const KEY = 'lads-sealed'

/**
 * What this visitor has marked as learned or owned. It stays in their browser
 * and is never sent anywhere.
 */
export function useSeals() {
  const seals = useState<Sealed[]>(KEY, () => [])

  onMounted(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]')
      if (Array.isArray(saved)) seals.value = saved
    } catch {
      // Storage is blocked or unreadable: seals just won't be remembered.
    }
  })

  const isSealed = (path: string) => seals.value.some((each) => each.path === path)

  function toggle(item: Sealed) {
    seals.value = isSealed(item.path)
      ? seals.value.filter(({ path }) => path !== item.path)
      : [...seals.value, item]
    try {
      localStorage.setItem(KEY, JSON.stringify(seals.value))
    } catch {
      // As above.
    }
  }

  return { seals, isSealed, toggle }
}
