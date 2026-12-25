const SIGNED_OUT =
  "You've been signed out. Sign in again in another tab, then come back and save. Your work is still here."

/**
 * What the article, product and collection forms have in common: loading,
 * saving, deleting, and not losing work by accident.
 */
export async function useEditForm<T extends Publishing>(kind: Kind, blank: T, load?: (saved: T) => T) {
  const nuxtApp = useNuxtApp()
  const param = String(useRoute().params.id)
  const id = ref(param === 'new' ? undefined : Number(param))
  const input = reactive(blank) as T
  const settled = ref('')
  const saving = ref(false)
  const problem = ref('')
  const catalogue = useCatalogue(kind)

  const now = () => JSON.stringify(input)
  const dirty = computed(() => settled.value !== '' && now() !== settled.value)
  /** Counts the form as saved the way it is now. */
  const settle = () => (settled.value = now())

  function fill(saved: T) {
    const known = load ? load(saved) : saved
    for (const key of Object.keys(blank) as (keyof T)[]) input[key] = known[key]
    settle()
  }

  // Leaving with unsaved work asks first, however you leave.
  const warn = (event: BeforeUnloadEvent) => {
    if (dirty.value) event.preventDefault()
  }
  onMounted(() => {
    addEventListener('beforeunload', warn)
    if (!settled.value) settle()
  })
  onBeforeUnmount(() => removeEventListener('beforeunload', warn))
  onBeforeRouteLeave(() => !dirty.value || confirm("Leave without saving? You'll lose your changes."))

  async function attempt(action: () => Promise<unknown>) {
    saving.value = true
    problem.value = ''
    try {
      await action()
      return true
    } catch (error) {
      problem.value = (error as { statusCode?: number }).statusCode === 401 ? SIGNED_OUT : errorMessage(error)
      return false
    } finally {
      saving.value = false
    }
  }

  const save = (status: Publishing['status']) =>
    attempt(async () => {
      const saved = await $fetch<{ id: number }>(`/api/admin/${kind}${id.value ? `/${id.value}` : ''}`, {
        method: id.value ? 'PUT' : 'POST',
        body: { ...input, status },
      })
      // The backend settles the address and the date, so read those back.
      const fresh = await $fetch<Publishing>(`/api/admin/${kind}/${saved.id}`)
      input.slug = fresh.slug
      input.status = fresh.status
      input.publishedAt = fresh.publishedAt
      settle()
      catalogue.refresh()
      if (!id.value) {
        id.value = saved.id
        await nuxtApp.runWithContext(() => navigateTo(`/admin/${kind}/${saved.id}`, { replace: true }))
      }
    })

  const remove = () =>
    attempt(async () => {
      await $fetch<unknown>(`/api/admin/${kind}/${id.value}`, { method: 'DELETE' })
      settle()
      await catalogue.refresh()
      await nuxtApp.runWithContext(() => navigateTo(`/admin/${kind}`))
    })

  if (id.value) {
    const { data, error } = await useFetch<T>(`/api/admin/${kind}/${id.value}`)
    if (!data.value) throw createError({ statusCode: error.value?.statusCode ?? 404, fatal: true })
    fill(structuredClone(toRaw(data.value)) as T)
  }

  return { id, input, dirty, saving, problem, save, remove, settle }
}
