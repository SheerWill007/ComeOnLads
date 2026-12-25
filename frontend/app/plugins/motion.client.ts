import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

export default defineNuxtPlugin((nuxtApp) => {
  gsap.registerPlugin(ScrollTrigger)

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lenis = still ? null : new Lenis({ lerp: 0.1, anchors: true, allowNestedScroll: true })
  if (lenis) {
    // One clock for both, so scroll-driven animation never lags the page.
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add((seconds) => lenis.raf(seconds * 1000))
    gsap.ticker.lagSmoothing(0)
  }

  nuxtApp.hook('page:finish', () => {
    requestAnimationFrame(() => {
      lenis?.resize()
      ScrollTrigger.refresh()
    })
  })

  return { provide: { motion: { gsap, ScrollTrigger, lenis, still } } }
})
