/** Whether the person looking at the page is signed in to post. */
export async function useOwner() {
  const { data, refresh } = await useFetch<{ signedIn: boolean }>('/api/auth/me', {
    key: 'owner',
    default: () => ({ signedIn: false }),
  })
  return { signedIn: computed(() => data.value.signedIn), refresh }
}
