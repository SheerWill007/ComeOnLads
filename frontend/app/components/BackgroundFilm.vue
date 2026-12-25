<script setup lang="ts">
/*
 * Films that play on the wall of the front page, one after the other. The other
 * pages are paper, which would cover them. They're dimmed
 * to the colour of the wall so that words stay readable, they never make a
 * sound, and they start only after the page itself has loaded.
 */
const FILMS = ['gifting-the-purdey-way', 'the-new-purdey-season']
const FADE = 1.5
const KEY = 'lads-film'

const players = useTemplateRef<HTMLVideoElement[]>('players')
const showing = ref(-1)
const playing = ref(false)
const missing = ref(false)
let small = false
let gone = false

function load(index: number) {
  const player = players.value![index]!
  player.muted = true
  if (!player.src) player.src = `/films/${FILMS[index]}${small ? '-small' : ''}.mp4`
  return player
}

async function show(index: number) {
  const player = load(index)
  player.currentTime = 0
  try {
    await player.play()
  } catch {
    // Some phones refuse while saving power. The wall is still there.
    playing.value = false
    return
  }
  if (gone) return
  showing.value = index
  playing.value = true
}

/** Fetches the next film while there's time, then fades across to it. */
function keepGoing(index: number) {
  const { duration, currentTime } = players.value![index]!
  if (index !== showing.value || !duration) return
  const next = (index + 1) % FILMS.length
  const left = duration - currentTime
  if (left < 15) load(next).preload = 'auto'
  if (left < FADE && players.value![next]!.paused) show(next)
}

function toggle() {
  const wanted = !playing.value
  playing.value = wanted
  if (!wanted) players.value!.forEach((player) => player.pause())
  else if (showing.value < 0) show(0)
  else players.value![showing.value]!.play()
  try {
    localStorage.setItem(KEY, wanted ? 'on' : 'off')
  } catch {
    // Storage is blocked: the choice just won't be remembered.
  }
}

onMounted(() => {
  small = matchMedia('(max-width: 48rem)').matches
  const { connection } = navigator as { connection?: { saveData?: boolean } }
  let choice: string | null = null
  try {
    choice = localStorage.getItem(KEY)
  } catch {
    // As above.
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || connection?.saveData
  if (choice === 'off' || (still && choice !== 'on')) return

  const start = () => setTimeout(() => !gone && show(0), 300)
  if (document.readyState === 'complete') start()
  else addEventListener('load', start, { once: true })
})
onBeforeUnmount(() => (gone = true))
</script>

<template>
  <div class="film" aria-hidden="true">
    <video
      v-for="(film, index) in FILMS"
      :key="film"
      ref="players"
      :class="{ showing: showing === index }"
      muted
      playsinline
      disablepictureinpicture
      preload="none"
      tabindex="-1"
      @timeupdate="keepGoing(index)"
      @error="missing = true"
    />
    <div class="veil" />
  </div>
  <div v-if="!missing" class="control">
    <button type="button" :aria-label="playing ? 'Pause the background film' : 'Play the background film'" @click="toggle">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path :d="playing ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.film {
  position: fixed;
  z-index: -1;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

video {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* Lifts the shadows, so the film still shows through the veil. */
  filter: brightness(1.5);
  opacity: 0;
  transition: opacity 1.5s linear;
}

.showing {
  opacity: 1;
}

/* The wall, see-through. Any thinner and text is hard to read over a bright sky. */
.veil {
  position: absolute;
  inset: 0;
  background:
    var(--pinstripe),
    color-mix(in oklch, var(--wall-deep) 72%, transparent);
}

/* Rides along the bottom of the window, and stops at the end of the page. */
.control {
  position: sticky;
  z-index: 10;
  bottom: 0;
  display: flex;
  justify-content: flex-end;
  height: 0;
  padding-inline: 1rem;
}

button {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid color-mix(in oklch, var(--brass) 60%, transparent);
  border-radius: 50%;
  background: color-mix(in oklch, var(--wall-deep) 80%, transparent);
  color: var(--cream);
  cursor: pointer;
  transform: translateY(calc(-100% - 1rem));
}

button:hover {
  color: var(--brass);
}

svg {
  width: 1.2rem;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linejoin: round;
}
</style>
