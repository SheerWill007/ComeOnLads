<script setup lang="ts">
const slug = String(useRoute().params.slug)
const product = await usePage<ProductPage>(`/api/products/${encodeURIComponent(slug)}`)
const { signedIn } = await useOwner()
const showPhoto = ref(false)

usePageSeo((base) => {
  if (!product.value) return { title: '' }
  const { name, summary, seoTitle, seoDescription, socialImageId, image, category, price, currency, url, merchant } =
    product.value
  return {
    title: seoTitle || name,
    description: seoDescription || summary,
    imageId: socialImageId ?? image?.id,
    schema: [
      // Search engines want a price with a product, so without one it's left out.
      ...(price && url
        ? [
            {
              '@type': 'Product',
              name,
              description: summary || undefined,
              image: image ? base + photoUrl(image.id) : undefined,
              offers: {
                '@type': 'Offer',
                price,
                priceCurrency: currency,
                url,
                seller: merchant ? { '@type': 'Organization', name: merchant } : undefined,
              },
            },
          ]
        : []),
      breadcrumbs(base, [
        { name: 'Essentials', path: '/essentials' },
        ...(category ? [{ name: category.name, path: `/essentials/${category.slug}` }] : []),
        { name, path: `/products/${slug}` },
      ]),
    ],
  }
})
</script>

<template>
  <div v-if="product" class="paper page-end">
    <article class="measure">
      <div class="photo">
        <div class="moulding gilt">
          <!-- The drawing hangs in the frame, and the glass shows the real thing. -->
          <MagnifyingGlass v-if="product.image">
            <SitePhoto :image="product.image" :fallback-alt="product.name" :real="showPhoto" sizes="(max-width: 56rem) 90vw, 36rem" eager />
            <template #closer><SitePhoto :image="product.image" real /></template>
          </MagnifyingGlass>
          <InkLetter v-else class="initial" :name="product.name" />
        </div>
        <UiButton v-if="product.image" type="button" variant="link" :aria-pressed="showPhoto" @click="showPhoto = !showPhoto">
          {{ showPhoto ? 'Back to the drawing' : 'See the photo' }}
        </UiButton>
      </div>

      <div class="words">
        <p class="kicker">
          <NuxtLink v-if="product.category" :to="`/essentials/${product.category.slug}`">{{ product.category.name }}</NuxtLink>
          <NuxtLink v-else to="/essentials">Essentials</NuxtLink>
        </p>
        <h1>{{ product.name }}</h1>
        <p v-if="product.summary" class="summary">{{ product.summary }}</p>
        <div class="buy">
          <p v-if="product.price">
            <strong>{{ formatPrice(product.price, product.currency) }}</strong>
            <span v-if="product.priceCheckedOn" class="quiet"> when checked on {{ formatDate(product.priceCheckedOn) }}</span>
          </p>
          <AffiliateNote v-if="hasAffiliateLink(product)" />
          <BuyLink :product="product" />
        </div>
        <SealToggle :path="`/products/${product.slug}`" :title="product.name" idle-text="I own this" saved-text="Owned" />
        <NuxtLink v-if="signedIn" class="quiet underline" :to="`/admin/products/${product.id}`">Edit</NuxtLink>
      </div>

      <div class="more">
        <section v-if="product.reason">
          <h2>Why we recommend it</h2>
          <p v-for="(text, index) in paragraphs(product.reason)" :key="index">{{ text }}</p>
        </section>
        <section v-if="product.features.length">
          <h2>Worth knowing</h2>
          <ul>
            <li v-for="feature in product.features" :key="feature">{{ feature }}</li>
          </ul>
        </section>
        <section v-if="product.alternatives.length" class="full">
          <h2>Alternatives</h2>
          <ProductAlternatives :alternatives="product.alternatives" />
        </section>
        <section v-if="product.articles.length || product.collections.length" class="full">
          <h2>Where we talk about it</h2>
          <p v-if="product.collections.length">
            In
            <template v-for="(each, index) in product.collections" :key="each.slug">
              <template v-if="index">, </template><NuxtLink :to="`/collections/${each.slug}`">{{ each.title }}</NuxtLink>
            </template>
          </p>
          <ArticleCard v-for="article in product.articles" :key="article.id" :article="article" look="row" />
        </section>
      </div>
    </article>
  </div>
</template>

<style scoped>
article {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: clamp(2rem, 6vw, 6rem);
  padding-top: clamp(2.5rem, 5vw, 4.5rem);
}

.photo {
  display: grid;
  justify-items: center;
  gap: 1.25rem;
  padding: 0 0.5rem;
}

.photo > .moulding {
  width: 100%;
}

.moulding {
  --size: clamp(0.8rem, 1.5vw, 1.35rem);
  position: relative;
}

.moulding img {
  width: 100%;
  max-width: none;
  max-height: 40rem;
  object-fit: contain;
}

.initial {
  aspect-ratio: 1;
}

.words,
.buy {
  display: grid;
  justify-items: start;
  gap: 1.25rem;
}

.buy {
  gap: 0.75rem;
}

.summary {
  font-size: 1.25rem;
  line-height: 1.45;
}

.more {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
  gap: 3rem clamp(2rem, 6vw, 6rem);
  padding-top: 2.5rem;
  border-top: 1px solid var(--border);
}

section {
  display: grid;
  align-content: start;
  gap: 1rem;
  font-size: 1.05rem;
}

.full {
  grid-column: 1 / -1;
}

ul:not([aria-label]) {
  display: grid;
  gap: 0.4rem;
  padding-left: 1.3rem;
  list-style: disc;
}

li::marker {
  color: var(--gilt-text);
}

@media (max-width: 56rem) {
  article {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
