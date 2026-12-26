<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  pagina: number;
  total: number;
}>();

const emit = defineEmits<{ mudar: [pagina: number] }>();

const paginas = computed(() => {
  const lista: number[] = [];
  const inicio = Math.max(1, Math.min(props.pagina - 2, props.total - 4));
  for (let p = inicio; p <= Math.min(props.total, inicio + 4); p += 1) lista.push(p);
  return lista;
});
</script>

<template>
  <nav v-if="total > 1" class="pagination" aria-label="Paginação">
    <button type="button" class="btn" :disabled="pagina <= 1" @click="emit('mudar', pagina - 1)">← Anterior</button>
    <button
      v-for="p in paginas"
      :key="p"
      type="button"
      class="btn page-btn"
      :class="{ 'btn-primary': p === pagina }"
      :aria-current="p === pagina ? 'page' : undefined"
      @click="emit('mudar', p)"
    >
      {{ p }}
    </button>
    <button type="button" class="btn" :disabled="pagina >= total" @click="emit('mudar', pagina + 1)">Próxima →</button>
  </nav>
</template>
