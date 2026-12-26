<script setup lang="ts">
const [{ data: site }, { data: parts, error }] = await Promise.all([
  useSite(),
  useFetch<HomePart[]>('/api/home', { default: () => [] }),
])

usePageSeo((base) => ({
  title: '',
  description: site.value.heroText,
  imageId: site.value.heroImageId,
  schema: [
    { '@type': 'Organization', name: 'ComeOnLads', url: base },
    {
      '@type': 'WebSite',
      name: 'ComeOnLads',
      url: base,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${base}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ],
}))
</script>

<template>
  <div>
    <HomeHero :title="site.heroTitle" :line="site.heroLine" :text="site.heroText" />
    <p v-if="error" class="paper down">The articles won't load right now. Try again in a minute.</p>
    <HomeSection v-for="part in parts" :key="part.id" :part="part" />
    <BackgroundFilm :image-id="site.heroImageId" />
  </div>
</template>

<style scoped>
.down {
  padding: 5rem var(--edge);
  font-size: 1.15rem;
  text-align: center;
}
</style>
