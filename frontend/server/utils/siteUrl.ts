import type { H3Event } from 'h3'

/** The site's own address, without a slash at the end. */
export const siteUrl = (event: H3Event) =>
  useRuntimeConfig(event).public.siteUrl || getRequestURL(event, { xForwardedHost: true }).origin
