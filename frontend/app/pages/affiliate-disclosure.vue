<script setup lang="ts">
const { data: site } = await useSite()
usePageSeo(() => ({ title: 'Affiliate links', description: site.value.disclosure }))
</script>

<template>
  <div class="paper page-end">
    <div class="measure">
      <header class="page-head"><h1>Affiliate links</h1></header>
      <div class="prose">
        <p>{{ site.disclosure }}</p>
        <h2>How to spot one</h2>
        <p>
          Every affiliate link has the words “Affiliate link” beside it, and there's a note before the first one on any
          page. Links without those words earn us nothing.
        </p>
        <h2>Where you buy</h2>
        <p>
          Nothing is sold on ComeOnLads. A shop link takes you to that shop, and your order, payment, delivery and
          returns are between you and them.
        </p>
        <h2>Prices</h2>
        <p>Prices change. Where we show one, it's what the shop charged when we last checked, so look before you buy.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.prose {
  justify-content: start;
}
</style>
