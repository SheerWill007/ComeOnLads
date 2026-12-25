interface Picture {
  element: HTMLElement
  angle: number
  speed: number
  stiffness: number
  seen: boolean
  visible: boolean
}

const hung = new Set<Picture>()
let motion: ReturnType<typeof useMotion>

function swing(_time: number, deltaMs: number) {
  const seconds = Math.min(deltaMs / 1000, 0.04)
  const pull = Math.max(-60, Math.min(60, motion.lenis?.velocity ?? 0))
  for (const picture of hung) {
    if (!picture.visible) continue
    const force = pull * 1.5 - picture.stiffness * picture.angle - 2.1 * picture.speed
    picture.speed += force * seconds
    picture.angle += picture.speed * seconds
    if (!pull && Math.abs(picture.angle) < 0.01 && Math.abs(picture.speed) < 0.02) {
      picture.angle = picture.speed = 0
    }
    picture.element.style.rotate = picture.angle ? `${picture.angle.toFixed(3)}deg` : ''
  }
}

/**
 * Hangs an element from a nail. Scrolling sets it swinging like a pendulum, and
 * it's still settling when it first comes into view.
 */
export function useSway(target: Readonly<Ref<HTMLElement | null>>) {
  motion = useMotion()

  onMounted(() => {
    const element = target.value
    if (!element || motion.still) return

    const picture: Picture = {
      element,
      angle: 0,
      speed: 0,
      // Bigger pictures swing slower, so neighbours fall out of step.
      stiffness: 9000 / Math.max(140, element.offsetHeight),
      seen: false,
      visible: false,
    }
    const observer = new IntersectionObserver(([entry]) => {
      picture.visible = entry!.isIntersecting
      if (picture.visible && !picture.seen) {
        picture.seen = true
        picture.angle = Math.random() < 0.5 ? -2.6 : 2.6
      }
    })
    observer.observe(element)
    if (!hung.size) motion.gsap.ticker.add(swing)
    hung.add(picture)

    onBeforeUnmount(() => {
      observer.disconnect()
      hung.delete(picture)
      if (!hung.size) motion.gsap.ticker.remove(swing)
    })
  })
}
