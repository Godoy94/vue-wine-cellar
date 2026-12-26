<script setup lang="ts">
import { ref } from "vue";
import type { Vinho } from "../types/vinho";
import { formatarAvaliacoes, formatarNota, iconeTipo, rotuloTipo } from "../utils/vinho";

defineProps<{
  vinho: Vinho;
  naCarta: boolean;
}>();

const emit = defineEmits<{ alternar: [vinho: Vinho] }>();

const imagemFalhou = ref(false);
</script>

<template>
  <article class="wine-card" :data-chave="vinho.chave">
    <div class="wine-media">
      <img
        v-if="vinho.imagem && !imagemFalhou"
        :src="vinho.imagem"
        :alt="`Garrafa de ${vinho.nome}`"
        loading="lazy"
        @error="imagemFalhou = true"
      />
      <span v-else class="wine-fallback" aria-hidden="true">{{ iconeTipo(vinho.tipo) }}</span>
      <span class="badge" :class="vinho.tipo">{{ iconeTipo(vinho.tipo) }} {{ rotuloTipo(vinho.tipo) }}</span>
    </div>
    <div class="wine-body">
      <p class="winery">{{ vinho.vinicola }}</p>
      <h3 class="wine-name">{{ vinho.nome }}</h3>
      <p class="origin muted">📍 {{ vinho.pais }}<template v-if="vinho.regiao"> · {{ vinho.regiao }}</template></p>
      <div class="wine-foot">
        <span class="rating" :title="formatarAvaliacoes(vinho.avaliacoes)">
          <span aria-hidden="true">★</span> {{ formatarNota(vinho.nota) }}
          <small class="muted">({{ vinho.avaliacoes.toLocaleString("pt-BR") }})</small>
        </span>
        <button
          type="button"
          class="btn carta-btn"
          :class="{ 'btn-primary': !naCarta, ativo: naCarta }"
          :aria-pressed="naCarta"
          @click="emit('alternar', vinho)"
        >
          {{ naCarta ? "✓ Na carta" : "+ Carta" }}
        </button>
      </div>
    </div>
  </article>
</template>
