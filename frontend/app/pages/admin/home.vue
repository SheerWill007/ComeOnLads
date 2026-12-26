<script setup lang="ts">
definePageMeta({ middleware: 'owner' })
useHead({ title: 'Front page' })

const [{ data: site, refresh }, { data: saved }, { data: labels }, ...catalogues] = await Promise.all([
  useSite(),
  useFetch<HomeSection[]>('/api/admin/home', { default: () => [] }),
  useManagedLabels(),
  useCatalogue('articles'),
  useCatalogue('products'),
  useCatalogue('collections'),
])
const words = reactive<Site>({ ...site.value })
const sections = ref<HomeSection[]>(structuredClone(toRaw(saved.value)))

const NAMES: Record<HomeSection['kind'], string> = {
  statement: 'Statement',
  'featured-articles': 'Featured articles',
  'latest-articles': 'Latest articles',
  'articles-of-type': 'Latest from a section',
  'featured-products': 'Featured products',
  collections: 'Collections',
  categories: 'Subjects',
  newsletter: 'Newsletter',
}
const adding = ref<HomeSection['kind']>('articles-of-type')

const featured = (['articles', 'products', 'collections'] as const).map((kind, index) => ({
  kind,
  heading: { articles: 'Featured articles', products: 'Featured products', collections: 'Collections to show first' }[kind],
  items: ref(
    catalogues[index]!.data.value
      .filter((item) => item.featuredPosition)
      .sort((a, b) => a.featuredPosition! - b.featuredPosition!)
      .map(({ id }) => ({ id })),
  ),
}))

const busy = ref('')
const done = ref('')
const problem = reactive<Record<string, string>>({})
async function attempt(name: string, action: () => Promise<unknown>) {
  busy.value = name
  done.value = problem[name] = ''
  try {
    await action()
    done.value = name
  } catch (error) {
    problem[name] = errorMessage(error)
  } finally {
    busy.value = ''
  }
}

const saveWords = () =>
  attempt('words', async () => {
    await $fetch('/api/site', { method: 'PUT', body: words })
    await refresh()
  })
const saveSections = () =>
  attempt('sections', async () => {
    sections.value = await $fetch<HomeSection[]>('/api/admin/home', { method: 'PUT', body: { sections: sections.value } })
  })
const saveFeatured = () =>
  attempt('featured', async () => {
    for (const { kind, items } of featured) {
      await $fetch(`/api/admin/featured/${kind}`, { method: 'PUT', body: { ids: items.value.map(({ id }) => id) } })
    }
    await Promise.all(catalogues.map((catalogue) => catalogue.refresh()))
  })

function move(from: number, by: number) {
  sections.value.splice(from + by, 0, ...sections.value.splice(from, 1))
}
function add() {
  const kind = adding.value
  const type = kind === 'articles-of-type' ? labels.value.types[0] : undefined
  sections.value.push({ kind, typeId: type?.id ?? null, heading: type?.name ?? NAMES[kind], intro: '', visible: true })
}
</script>

<template>
  <AdminShell heading="Front page">
    <template #actions>
      <UiButton as-child variant="link"><NuxtLink to="/" target="_blank">See the front page</NuxtLink></UiButton>
    </template>
    <div class="parts">
      <form class="form" @submit.prevent="saveWords">
        <h2>The opening, and words used across the site</h2>
        <div class="field">
          <UiLabel for="hero-title">Big title</UiLabel>
          <UiInput id="hero-title" v-model="words.heroTitle" required maxlength="60" />
        </div>
        <div class="field">
          <UiLabel for="hero-line">Line under it</UiLabel>
          <UiInput id="hero-line" v-model="words.heroLine" maxlength="120" />
        </div>
        <div class="field">
          <UiLabel for="hero-text">Introduction</UiLabel>
          <UiTextarea id="hero-text" v-model="words.heroText" maxlength="400" />
        </div>
        <PhotoField
          v-model="words.heroImageId"
          real
          label="Your own picture"
          hint="It fills the first screen in place of the film. Wide photos fit best."
          :longest-side="2400"
        />
        <div class="field">
          <UiLabel for="author">Usual author</UiLabel>
          <UiInput id="author" v-model="words.author" maxlength="120" />
        </div>
        <div class="field">
          <UiLabel for="disclosure">Affiliate disclosure</UiLabel>
          <UiTextarea id="disclosure" v-model="words.disclosure" required maxlength="1000" />
          <span class="quiet">Shown on every page that has an affiliate link.</span>
        </div>
        <AdminSaveLine label="Save these words" :busy="busy === 'words'" :done="done === 'words'" :problem="problem.words" />
      </form>

      <form class="form" @submit.prevent="saveFeatured">
        <h2>What's featured</h2>
        <div v-for="group in featured" :key="group.kind" class="field">
          <h3>{{ group.heading }}</h3>
          <AdminItemList v-model="group.items.value" :kind="group.kind" />
          <select
            class="select"
            :aria-label="`Add to ${group.heading.toLowerCase()}`"
            @change="
              (event) => {
                const select = event.target as HTMLSelectElement
                group.items.value = [...group.items.value, { id: Number(select.value) }]
                select.value = ''
              }
            "
          >
            <option value="">Add one…</option>
            <option
              v-for="item in catalogues[['articles', 'products', 'collections'].indexOf(group.kind)]!.data.value.filter(
                ({ id }) => !group.items.value.some((each) => each.id === id),
              )"
              :key="item.id"
              :value="item.id"
            >
              {{ nameOf(item) }}{{ standing(item) === 'Published' ? '' : ` (${standing(item).toLowerCase()})` }}
            </option>
          </select>
        </div>
        <AdminSaveLine label="Save what's featured" :busy="busy === 'featured'" :done="done === 'featured'" :problem="problem.featured" />
      </form>

      <form class="form wide" @submit.prevent="saveSections">
        <h2>The parts of the page, in order</h2>
        <p class="quiet">A part with nothing published in it stays hidden until there is.</p>
        <ol>
          <li v-for="(section, index) in sections" :key="index">
            <div class="line">
              <label class="check"><input v-model="section.visible" type="checkbox"> {{ NAMES[section.kind] }}</label>
              <AdminMoveButtons
                :name="section.heading"
                :first="index === 0"
                :last="index === sections.length - 1"
                @move="move(index, $event)"
                @remove="sections.splice(index, 1)"
              />
            </div>
            <div class="fields">
              <UiInput v-model="section.heading" required maxlength="120" aria-label="Heading" />
              <UiInput v-model="section.intro" maxlength="600" aria-label="Introduction" placeholder="Introduction (optional)" />
              <select v-if="section.kind === 'articles-of-type'" v-model="section.typeId" class="select" aria-label="Section">
                <option v-for="type in labels.types" :key="type.id" :value="type.id">{{ type.name }}</option>
              </select>
            </div>
          </li>
        </ol>
        <div class="actions">
          <select v-model="adding" class="select add" aria-label="Part to add">
            <option v-for="(name, kind) in NAMES" :key="kind" :value="kind">{{ name }}</option>
          </select>
          <UiButton type="button" variant="outline" @click="add">Add this part</UiButton>
        </div>
        <AdminSaveLine label="Save the page" :busy="busy === 'sections'" :done="done === 'sections'" :problem="problem.sections" />
      </form>
    </div>
  </AdminShell>
</template>

<style scoped>
.parts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
  align-items: start;
  gap: 4rem clamp(2.5rem, 5vw, 5rem);
}

.form {
  max-width: none;
}

.wide {
  grid-column: 1 / -1;
}

li {
  display: grid;
  gap: 0.5rem;
  padding-block: 0.75rem 1.25rem;
  border-top: 1px solid var(--border);
}

.line {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 0.75rem;
}

.add {
  width: auto;
}
</style>
