<script setup lang="ts">
/*
 * The films on the front page, one after the other. They stay put while the
 * page scrolls over them, never make a sound, and start only after the page
 * itself has loaded. A still from the first film shows until then, and for
 * anyone who doesn't get the films.
 */
defineProps<{
  /** The owner's own picture, shown in place of the films. */
  imageId: string | null
}>()

/** Where each one starts and stops, in seconds, to leave out its title cards. */
const FILMS = [
  { name: 'gifting-the-purdey-way', from: 0, to: 46.4 },
  { name: 'the-new-purdey-season', from: 5.1, to: 35.8 },
]
const FADE = 1.5

const players = useTemplateRef<HTMLVideoElement[]>('players')
const showing = ref(-1)
let small = false
let gone = false

function load(index: number) {
  const player = players.value![index]!
  player.muted = true
  if (!player.src) player.src = `/films/${FILMS[index]!.name}${small ? '-small' : ''}.mp4`
  return player
}

async function show(index: number) {
  const player = load(index)
  const before = players.value![showing.value]
  player.currentTime = FILMS[index]!.from
  try {
    await player.play()
  } catch {
    // Some phones refuse while saving power. The still is there instead.
    return
  }
  if (gone) return
  showing.value = index
  if (before && before !== player) setTimeout(() => before.pause(), FADE * 1000)
}

/** Fetches the next film while there's time, then fades across to it. */
function keepGoing(index: number) {
  if (gone || index !== showing.value) return
  const next = (index + 1) % FILMS.length
  const left = FILMS[index]!.to - players.value![index]!.currentTime
  if (left < 15) load(next).preload = 'auto'
  if (left < FADE && players.value![next]!.paused) show(next)
}

onMounted(() => {
  if (!players.value?.length) return
  small = matchMedia('(max-width: 48rem)').matches
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || connection?.saveData
  if (still) return

  const start = () => setTimeout(() => !gone && show(0), 300)
  if (document.readyState === 'complete') start()
  else addEventListener('load', start, { once: true })
})
onBeforeUnmount(() => (gone = true))
</script>

<template>
  <div class="film" aria-hidden="true">
    <img v-if="imageId" :src="photoUrl(imageId)" alt="" fetchpriority="high">
    <template v-else>
      <picture>
        <source media="(max-aspect-ratio: 1 / 1)" srcset="/films/still-small.jpg">
        <img src="/films/still.jpg" alt="" fetchpriority="high">
      </picture>
      <video
        v-for="({ name }, index) in FILMS"
        :key="name"
        ref="players"
        :class="{ showing: showing === index }"
        muted
        playsinline
        disablepictureinpicture
        preload="none"
        tabindex="-1"
        @timeupdate="keepGoing(index)"
      />
    </template>
  </div>
</template>

<style scoped>
.film {
  position: fixed;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  background: var(--wall);
  pointer-events: none;
}

img,
video {
  position: absolute;
  width: 100%;
  max-width: none;
  height: 100%;
  object-fit: cover;
}

video {
  opacity: 0;
  transition: opacity 1.5s linear;
}

.showing {
  opacity: 1;
}
</style>
