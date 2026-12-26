<script setup lang="ts">
/** An article's whole page. The preview in the dashboard draws it with this too. */
const props = defineProps<{ article: Article }>()

const headings = computed(() => mainHeadings(props.article.content))
const hasAffiliateLinks = computed(() => props.article.products.some(hasAffiliateLink))
const { signedIn } = await useOwner()
</script>

<template>
  <article class="paper page-end">
    <header class="measure">
      <p class="kicker">
        <NuxtLink :to="`/${article.type.slug}`">{{ article.type.name }}</NuxtLink>
        <template v-if="article.category">
          · <NuxtLink :to="`/topics/${article.category.slug}`">{{ article.category.name }}</NuxtLink>
        </template>
      </p>
      <h1>{{ article.title }}</h1>
      <p v-if="article.summary" class="summary">{{ article.summary }}</p>
      <p class="quiet facts">
        <span v-if="article.author">By {{ article.author }}</span>
        <time v-if="article.publishedAt" :datetime="article.publishedAt">{{ formatDate(article.publishedAt) }}</time>
        <span>{{ article.readingMinutes }} minute read</span>
        <NuxtLink v-if="signedIn" :to="`/admin/articles/${article.id}`">Edit</NuxtLink>
      </p>
    </header>

    <div v-if="article.image" class="lead measure">
      <div class="moulding gilt">
        <SitePhoto :image="article.image" sizes="(max-width: 72rem) 92vw, 66rem" eager />
      </div>
    </div>

    <div v-if="hasAffiliateLinks || headings.length > 2" class="before">
      <AffiliateNote v-if="hasAffiliateLinks" />
      <nav v-if="headings.length > 2" aria-label="In this article">
        <h2>In this article</h2>
        <ol>
          <li v-for="{ id, text } in headings" :key="id"><a :href="`#${id}`">{{ text }}</a></li>
        </ol>
      </nav>
    </div>

    <ArticleBody
      class="body"
      :content="article.content"
      :products="article.products"
      :images="article.images"
      :related="article.related"
    />

    <footer>
      <SealToggle
        :path="articlePath(article)"
        :title="article.title"
        idle-text="I've learned this"
        saved-text="Learned"
      />
      <ul v-if="article.tags.length" aria-label="Tags">
        <li v-for="tag in article.tags" :key="tag.slug"><NuxtLink :to="`/tags/${tag.slug}`">{{ tag.name }}</NuxtLink></li>
      </ul>
    </footer>

    <section v-if="article.more.length" class="measure more">
      <h2>More to read</h2>
      <div class="grid-3">
        <ArticleCard v-for="other in article.more" :key="other.id" :article="other" />
      </div>
    </section>
  </article>
</template>

<style scoped>
header {
  display: grid;
  justify-items: center;
  gap: 1.1rem;
  padding-block: clamp(2.5rem, 6vw, 5rem) clamp(2rem, 4vw, 3.25rem);
  text-align: center;
}

h1 {
  max-width: 18ch;
}

.summary {
  max-width: 40ch;
  font-size: clamp(1.15rem, 1.8vw, 1.35rem);
  line-height: 1.4;
  text-wrap: balance;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.1rem 1.4rem;
}

.lead {
  max-width: 66rem;
  padding: 0 0.6rem;
}

.lead .moulding {
  --size: clamp(0.7rem, 1.5vw, 1.35rem);
  position: relative;
}

.lead img {
  width: 100%;
  max-height: 44rem;
  object-fit: cover;
}

.before {
  display: grid;
  gap: 1.5rem;
  width: min(100% - 2 * var(--edge), 42rem);
  margin: 2.75rem auto 0;
}

nav {
  padding-block: 1.25rem;
  border-block: 1px solid var(--border);
}

nav h2 {
  margin-bottom: 0.5rem;
  color: var(--gilt-text);
  font-family: var(--font-sans);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}

nav ol {
  padding-left: 1.5rem;
  list-style: decimal;
}

nav a:hover {
  text-decoration: underline;
}

.body {
  margin-top: 2.75rem;
  padding-inline: var(--edge);
}

footer {
  display: grid;
  gap: 1.75rem;
  width: min(100% - 2 * var(--edge), 42rem);
  margin: 3.5rem auto 0;
}

footer ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
}

footer li a {
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  text-decoration: underline;
  text-decoration-color: var(--gilt-text);
}

.more {
  display: grid;
  gap: 2rem;
  margin-top: clamp(4rem, 8vw, 7rem);
  padding-top: 2.5rem;
  border-top: 1px solid var(--border);
}
</style>
