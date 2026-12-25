<script setup lang="ts">
definePageMeta({ middleware: 'owner', key: 'edit-collection' })

const blank: CollectionInput = {
  title: '',
  summary: '',
  intro: '',
  imageId: null,
  products: [],
  slug: '',
  status: 'draft',
  publishedAt: null,
  featured: false,
  seoTitle: '',
  seoDescription: '',
  socialImageId: null,
}
const { id, input, dirty, saving, problem, save, remove } = await useEditForm('collections', blank)
useHead({ title: () => (id.value ? `Edit: ${input.title}` : 'New collection') })

const picker = useTemplateRef('picker')
const products = computed({
  get: () => input.products.map(({ productId, note }) => ({ id: productId, note })),
  set: (items) => (input.products = items.map(({ id: productId, note }) => ({ productId, note }))),
})
const setNote = (productId: number, note: string) =>
  (input.products.find((each) => each.productId === productId)!.note = note)
</script>

<template>
  <AdminShell :heading="id ? 'Edit collection' : 'New collection'">
    <div class="editing">
      <div class="form">
        <div class="field">
          <UiLabel for="title">Title</UiLabel>
          <UiInput id="title" v-model="input.title" maxlength="160" autocomplete="off" placeholder="Everything You Need for Your First Home" />
        </div>
        <div class="field">
          <UiLabel for="summary">Short description</UiLabel>
          <UiTextarea id="summary" v-model="input.summary" maxlength="400" />
        </div>
        <div class="field">
          <UiLabel for="intro">Introduction <span class="quiet font-normal">(optional)</span></UiLabel>
          <UiTextarea id="intro" v-model="input.intro" class="min-h-32" maxlength="5000" />
        </div>
        <div class="field">
          <h2>Products</h2>
          <AdminItemList v-model="products" kind="products">
            <template #default="{ item }">
              <UiInput
                :model-value="item.note"
                class="mb-2"
                maxlength="1000"
                aria-label="Why it's in this collection"
                placeholder="Why it's here (optional). Without this, the product's own reason is shown."
                @update:model-value="setNote(item.id, String($event))"
              />
            </template>
          </AdminItemList>
          <UiButton type="button" variant="outline" size="sm" class="justify-self-start" @click="picker?.open()">
            Add a product
          </UiButton>
          <AdminItemPicker
            ref="picker"
            kind="products"
            :without="input.products.map(({ productId }) => productId)"
            @pick="input.products.push({ productId: $event, note: '' })"
          />
        </div>
      </div>
      <div class="side">
        <AdminPublishPanel
          :id="id"
          :model-value="input"
          :name="input.title || 'Untitled'"
          :description="input.summary"
          noun="collection"
          folder="/collections"
          :dirty="dirty"
          :saving="saving"
          :problem="problem"
          :preview="`/admin/preview/collections-${id}`"
          @save="save"
          @remove="remove"
        />
        <PhotoField v-model="input.imageId" label="Main photo" hint="Without one, the first product's photo is used." />
      </div>
    </div>
  </AdminShell>
</template>
