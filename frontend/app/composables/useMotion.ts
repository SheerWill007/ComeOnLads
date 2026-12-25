/** GSAP and Lenis. They only exist in the browser, so use them after mounting. */
export const useMotion = () => useNuxtApp().$motion!
