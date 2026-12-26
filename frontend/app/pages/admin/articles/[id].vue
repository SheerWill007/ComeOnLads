<script setup lang="ts">
import ArticleEditor from '~/editor/ArticleEditor.vue'

// One key, so that saving a new article for the first time doesn't reload it.
definePageMeta({ middleware: 'owner', key: 'edit-article' })

const [{ data: labels }, { data: site }, { data: products }] = await Promise.all([
  useManagedLabels(),
  useSite(),
  useCatalogue('products'),
])
const blank: ArticleInput = {
  title: '',
  summary: '',
  author: site.value.author,
  typeId: Number(useRoute().query.section) || labels.value.types[0]?.id || null,
  categoryId: null,
  imageId: null,
  tags: [],
  content: { type: 'doc', content: [] },
  slug: '',
  status: 'draft',
  publishedAt: null,
  featured: false,
  seoTitle: '',
  seoDescription: '',
  socialImageId: null,
}
const { id, input, dirty, saving, problem, save, remove, settle } = await useEditForm('articles', blank, (saved) => ({
  ...saved,
  tags: (saved.tags as unknown as Label[]).map(({ name }) => name),
}))
useHead({ title: () => (id.value ? `Edit: ${input.title}` : 'New article') })

const folder = computed(() => `/${labels.value.types.find((type) => type.id === input.typeId)?.slug ?? ''}`)
const tags = computed({
  get: () => input.tags.join(', '),
  set: (text) => (input.tags = [...new Set(text.split(',').map((tag) => tag.trim()).filter(Boolean))]),
})

// Products in the article that readers wouldn't see.
const hidden = computed(() => {
  const used = new Set<unknown>()
  const visit = ({ attrs, content }: Block) => {
    if (attrs?.productId) used.add(attrs.productId)
    for (const each of (attrs?.productIds as number[]) ?? []) used.add(each)
    content?.forEach(visit)
  }
  visit(input.content)
  return products.value.filter((product) => used.has(product.id) && standing(product) !== 'Published')
})
</script>

<template>
  <AdminShell :heading="id ? 'Edit article' : 'New article'">
    <div class="editing">
      <div class="form">
        <div class="field">
          <UiLabel for="title">Title</UiLabel>
          <UiInput id="title" v-model="input.title" class="title" maxlength="160" autocomplete="off" />
        </div>
        <div class="field">
          <UiLabel for="summary">Short introduction</UiLabel>
          <UiTextarea id="summary" v-model="input.summary" maxlength="400" />
          <span class="quiet">Shown under the title, on cards and in search results.</span>
        </div>
        <ClientOnly>
          <ArticleEditor v-model="input.content" @ready="settle" />
          <template #fallback><p class="quiet">Getting the editor ready…</p></template>
        </ClientOnly>
      </div>

      <div class="side">
        <AdminPublishPanel
          :id="id"
          :model-value="input"
          :name="input.title || 'Untitled'"
          :description="input.summary"
          noun="article"
          :folder="folder"
          :dirty="dirty"
          :saving="saving"
          :problem="problem"
          :preview="`/admin/preview/articles-${id}`"
          @save="save"
          @remove="remove"
        />
        <p v-if="hidden.length" class="problem">
          Readers won't see {{ hidden.map(nameOf).join(', ') }} until
          <NuxtLink :to="hidden.length === 1 ? `/admin/products/${hidden[0]!.id}` : '/admin/products'" target="_blank">{{ hidden.length === 1 ? "it's published" : "they're published" }}</NuxtLink>.
        </p>
        <div class="field">
          <UiLabel for="type">Section</UiLabel>
          <select id="type" v-model="input.typeId" class="select">
            <option v-for="type in labels.types" :key="type.id" :value="type.id">{{ type.name }}</option>
          </select>
        </div>
        <div class="field">
          <UiLabel for="category">Category</UiLabel>
          <select id="category" v-model="input.categoryId" class="select">
            <option :value="null">None</option>
            <option v-for="category in labels.categories" :key="category.id" :value="category.id">{{ category.name }}</option>
          </select>
        </div>
        <div class="field">
          <UiLabel for="tags">Tags</UiLabel>
          <UiInput id="tags" :model-value="tags" placeholder="shaving, morning routine" @change="tags = $event.target.value" />
          <span class="quiet">Separate them with commas.</span>
        </div>
        <PhotoField v-model="input.imageId" label="Main photo" hint="It's turned into a pen drawing. Wide photos fit best." />
        <div class="field">
          <UiLabel for="author">Author</UiLabel>
          <UiInput id="author" v-model="input.author" maxlength="120" />
        </div>
      </div>
    </div>
  </AdminShell>
</template>

<style scoped>
.title {
  height: auto;
  padding-block: 0.6rem;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.65rem;
}
</style>
