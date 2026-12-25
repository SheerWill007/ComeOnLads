/** The backend's own words where it has some, otherwise something a person can act on. */
export function errorMessage(error: unknown) {
  const { statusCode, data } = error as {
    statusCode?: number
    data?: { message?: string | string[] }
  }
  if (statusCode === 429) return 'Too many tries. Wait a minute, then try again.'
  if (!statusCode || statusCode === 502) return "Can't reach the server. Try again in a minute."
  // Validation messages arrive as "title: Give it a title".
  const message = [data?.message ?? 'Something went wrong. Try again.'].flat()
  return message.map((line) => line.replace(/^\w+: /, '')).join('. ')
}
