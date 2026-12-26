<script setup lang="ts">
definePageMeta({ middleware: 'owner', key: 'edit-product' })

const { data: labels } = await useManagedLabels()
const usedIn = ref<{ kind: string; id: number; title: string }[]>([])
const blank: ProductInput = {
  name: '',
  summary: '',
  reason: '',
  features: [],
  categoryId: null,
  imageId: null,
  merchant: '',
  url: null,
  isAffiliate: false,
  price: null,
  currency: 'GBP',
  priceCheckedOn: null,
  alternatives: [],
  slug: '',
  status: 'draft',
  publishedAt: null,
  featured: false,
  seoTitle: '',
  seoDescription: '',
  socialImageId: null,
}
const { id, input, dirty, saving, problem, save, remove } = await useEditForm('products', blank, (saved) => {
  usedIn.value = (saved as unknown as { usedIn: typeof usedIn.value }).usedIn
  return saved
})
useHead({ title: () => (id.value ? `Edit: ${input.name}` : 'New product') })

const features = computed({
  get: () => input.features.join('\n'),
  set: (text) => (input.features = text.split('\n').map((line) => line.trim()).filter(Boolean)),
})
const orNull = (value: string | number) => String(value).trim() || null

// Typing a price means you've just looked at it.
function setPrice(value: string | number) {
  input.price = orNull(value)
  input.priceCheckedOn = input.price ? new Date().toLocaleDateString('en-CA') : null
}

const picker = useTemplateRef('picker')
const TIERS: Tier[] = ['budget', 'mid-range', 'premium']
const alternatives = computed({
  get: () => input.alternatives.map(({ productId, tier }) => ({ id: productId, tier })),
  set: (items) => (input.alternatives = items.map(({ id: productId, tier }) => ({ productId, tier }))),
})
function setTier(productId: number, tier: Tier) {
  input.alternatives = input.alternatives.map((each) => (each.productId === productId ? { productId, tier } : each))
}
</script>

<template>
  <AdminShell :heading="id ? 'Edit product' : 'New product'">
    <div class="editing">
      <div class="form">
        <p v-if="usedIn.length" class="used">
          Used in
          <template v-for="(each, index) in usedIn" :key="`${each.kind}-${each.id}`">
            <template v-if="index">, </template><NuxtLink :to="`/admin/${each.kind}/${each.id}`">{{ each.title }}</NuxtLink>
          </template>. Changes you save here show up there too.
        </p>
        <div class="field">
          <UiLabel for="name">Name</UiLabel>
          <UiInput id="name" v-model="input.name" maxlength="160" autocomplete="off" />
        </div>
        <div class="field">
          <UiLabel for="summary">Short description</UiLabel>
          <UiTextarea id="summary" v-model="input.summary" maxlength="400" />
        </div>
        <div class="field">
          <UiLabel for="reason">Why you recommend it</UiLabel>
          <UiTextarea id="reason" v-model="input.reason" class="min-h-32" maxlength="5000" />
        </div>
        <div class="field">
          <UiLabel for="features">Important features</UiLabel>
          <UiTextarea id="features" :model-value="features" class="min-h-28" @change="features = $event.target.value" />
          <span class="quiet">One on each line.</span>
        </div>

        <fieldset>
          <legend>Where to buy it</legend>
          <div class="field">
            <UiLabel for="merchant">Shop</UiLabel>
            <UiInput id="merchant" v-model="input.merchant" maxlength="120" placeholder="The shop's name" />
          </div>
          <div class="field">
            <UiLabel for="url">Link</UiLabel>
            <UiInput id="url" type="url" :model-value="input.url ?? ''" maxlength="2000" placeholder="https://" @update:model-value="input.url = orNull($event)" />
          </div>
          <label class="check">
            <input v-model="input.isAffiliate" type="checkbox">
            This is an affiliate link. Readers will be told.
          </label>
          <div class="price">
            <div class="field">
              <UiLabel for="price">Price <span class="quiet font-normal">(optional)</span></UiLabel>
              <UiInput id="price" inputmode="decimal" :model-value="input.price ?? ''" placeholder="24.99" @update:model-value="setPrice" />
            </div>
            <div class="field">
              <UiLabel for="currency">Currency</UiLabel>
              <select id="currency" v-model="input.currency" class="select">
                <option v-for="code in ['GBP', 'EUR', 'USD', 'INR']" :key="code">{{ code }}</option>
              </select>
            </div>
            <div class="field">
              <UiLabel for="checked">Checked on</UiLabel>
              <UiInput id="checked" type="date" :model-value="input.priceCheckedOn ?? ''" :disabled="!input.price" @update:model-value="input.priceCheckedOn = orNull($event)" />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Alternatives</legend>
          <p class="quiet">Shown with this product wherever it appears. Each one is a product of its own.</p>
          <AdminItemList v-model="alternatives" kind="products">
            <template #default="{ item }">
              <select
                class="select"
                aria-label="How it compares"
                :value="item.tier"
                @change="setTier(item.id, ($event.target as HTMLSelectElement).value as Tier)"
              >
                <option v-for="tier in TIERS" :key="tier" :value="tier">{{ tier[0]!.toUpperCase() + tier.slice(1) }}</option>
              </select>
            </template>
          </AdminItemList>
          <UiButton type="button" variant="outline" size="sm" class="justify-self-start" @click="picker?.open()">
            Add an alternative
          </UiButton>
          <AdminItemPicker
            ref="picker"
            kind="products"
            :without="[...(id ? [id] : []), ...input.alternatives.map(({ productId }) => productId)]"
            @pick="input.alternatives.push({ productId: $event, tier: 'budget' })"
          />
        </fieldset>
      </div>

      <div class="side">
        <AdminPublishPanel
          :id="id"
          :model-value="input"
          :name="input.name || 'Unnamed'"
          :description="input.summary"
          noun="product"
          folder="/products"
          :dirty="dirty"
          :saving="saving"
          :problem="problem"
          @save="save"
          @remove="remove"
        />
        <div class="field">
          <UiLabel for="category">Category</UiLabel>
          <select id="category" v-model="input.categoryId" class="select">
            <option :value="null">None</option>
            <option v-for="category in labels.productCategories" :key="category.id" :value="category.id">{{ category.name }}</option>
          </select>
        </div>
        <PhotoField v-model="input.imageId" label="Photo" hint="It's turned into a pen drawing. A square photo on a plain background works best." />
      </div>
    </div>
  </AdminShell>
</template>

<style scoped>
.used a {
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}

fieldset {
  display: grid;
  gap: 1.35rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border);
}

legend {
  float: left;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.4rem;
}

legend + * {
  clear: both;
}

.price {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 1rem;
}
</style>
