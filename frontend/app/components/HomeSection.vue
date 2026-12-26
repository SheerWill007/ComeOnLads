<script setup lang="ts">
/** One part of the homepage. The owner decides which there are, and their order. */
const props = defineProps<{ part: HomePart }>()

// What `items` holds depends on the kind of part, so each is read as its own.
const articles = computed(() => (props.part.items ?? []) as ArticleSummary[])
const products = computed(() => (props.part.items ?? []) as Product[])
const collections = computed(() => (props.part.items ?? []) as CollectionSummary[])
const subjects = computed(() => (props.part.items ?? []) as LabelDetails[])
const id = useId()
</script>

<template>
  <WallText v-if="part.kind === 'statement'" class="paper" :heading="part.heading">
    <p v-if="part.intro">{{ part.intro }}</p>
  </WallText>

  <section v-else :class="[part.kind, ['collections', 'newsletter'].includes(part.kind) ? 'wall' : 'paper']" :aria-labelledby="id">
    <div class="measure">
      <header>
        <h2 :id="id">{{ part.heading }}</h2>
        <p v-if="part.intro" class="intro">{{ part.intro }}</p>
        <NuxtLink v-if="part.kind === 'articles-of-type' && part.type" :to="`/${part.type.slug}`">
          All of {{ part.type.name }}
        </NuxtLink>
        <NuxtLink v-else-if="part.kind === 'featured-products'" to="/essentials">All essentials</NuxtLink>
        <NuxtLink v-else-if="part.kind === 'collections'" to="/collections">All collections</NuxtLink>
      </header>

      <div v-if="part.kind === 'featured-articles'" class="featured">
        <ArticleCard :article="articles[0]!" look="lead" />
        <div v-if="articles.length > 1" class="others">
          <ArticleCard v-for="article in articles.slice(1)" :key="article.id" :article="article" />
        </div>
      </div>
      <div v-else-if="part.kind === 'latest-articles'" class="grid-3">
        <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
      </div>
      <div v-else-if="part.kind === 'articles-of-type'" class="rows">
        <ArticleCard v-for="article in articles" :key="article.id" :article="article" look="row" />
      </div>
      <template v-else-if="part.kind === 'featured-products'">
        <AffiliateNote v-if="products.some(hasAffiliateLink)" />
        <div class="tiles">
          <ProductTile v-for="product in products" :key="product.id" :product="product" />
        </div>
      </template>
      <div v-else-if="part.kind === 'collections'" class="grid-3">
        <CollectionCard v-for="each in collections" :key="each.id" :collection="each" />
      </div>
      <ul v-else-if="part.kind === 'categories'">
        <li v-for="subject in subjects" :key="subject.id">
          <NuxtLink :to="`/topics/${subject.slug}`">{{ subject.name }} <span>{{ subject.count }}</span></NuxtLink>
        </li>
      </ul>
      <NewsletterForm v-else-if="part.kind === 'newsletter'" />
    </div>
  </section>
</template>

<style scoped>
section {
  padding-block: clamp(3rem, 6vw, 5.5rem);
}

.measure {
  display: grid;
  gap: clamp(1.75rem, 3vw, 2.75rem);
}

section:not(.wall) + section:not(.wall) > .measure {
  padding-top: clamp(3rem, 6vw, 5.5rem);
  border-top: 1px solid var(--border);
}

section:not(.wall):has(+ section:not(.wall)) {
  padding-bottom: 0;
}

header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 2rem;
}

.intro {
  color: var(--muted-foreground);
  font-size: 1.1rem;
}

header a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  margin-left: auto;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}

.others {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 2.5rem clamp(1.25rem, 2.5vw, 2.25rem);
  margin-top: 3rem;
}

.rows {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 30rem), 1fr));
  column-gap: clamp(2rem, 5vw, 5rem);
}

.tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15.5rem), 1fr));
  gap: 2.5rem clamp(1.25rem, 2.5vw, 2.25rem);
}

/* The film again, dimmed until words are easy to read over it. */
.wall {
  background:
    var(--pinstripe),
    color-mix(in oklch, var(--wall-deep) 82%, transparent);
}

.newsletter .measure {
  justify-items: center;
  text-align: center;
}

.newsletter header {
  flex-direction: column;
  align-items: center;
}

.wall + .wall {
  padding-top: 0;
}

.categories ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  column-gap: clamp(1.5rem, 4vw, 4rem);
}

.categories li {
  border-top: 1px solid var(--border);
}

.categories li a {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-block: 0.85rem;
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 1.45rem;
  line-height: 1.2;
}

.categories li a:hover {
  color: var(--gilt-text);
}

.categories span {
  color: var(--muted-foreground);
  font-family: var(--font-sans);
  font-size: 1rem;
}
</style>
