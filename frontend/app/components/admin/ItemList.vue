<script setup lang="ts" generic="T extends { id: number }">
/** Chosen products or articles, in order, each of which can be moved or taken out. */
const props = defineProps<{ kind: Kind }>()
const items = defineModel<T[]>({ required: true })
const { data: catalogue } = useCatalogue(props.kind)
const known = (id: number) => catalogue.value.find((item) => item.id === id)

function move(from: number, by: number) {
  const list = [...items.value]
  list.splice(from + by, 0, ...list.splice(from, 1))
  items.value = list
}
</script>

<template>
  <ol v-if="items.length">
    <li v-for="(item, index) in items" :key="item.id">
      <div class="line">
        <span class="name">
          {{ known(item.id) ? nameOf(known(item.id)!) : 'Deleted' }}
          <span v-if="known(item.id) && standing(known(item.id)!) !== 'Published'" class="quiet">
            {{ standing(known(item.id)!) }}
          </span>
        </span>
        <AdminMoveButtons
          :name="known(item.id) ? nameOf(known(item.id)!) : 'this'"
          :first="index === 0"
          :last="index === items.length - 1"
          @move="move(index, $event)"
          @remove="items = items.filter((_, at) => at !== index)"
        />
      </div>
      <slot :item="item" />
    </li>
  </ol>
</template>

<style scoped>
ol {
  display: block;
  padding: 0;
  border-top: 1px solid var(--border);
  list-style: none;
}

li {
  padding-block: 0.35rem;
  border-bottom: 1px solid var(--border);
}

.line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 1rem;
}

.name {
  overflow-wrap: anywhere;
}
</style>
