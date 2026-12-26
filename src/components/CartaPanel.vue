<script setup lang="ts">
import { computed } from "vue";
import type { ItemCarta } from "../types/vinho";
import { contarPorTipo, formatarNota, iconeTipo, mediaNotas } from "../utils/vinho";

const props = defineProps<{
  carta: ItemCarta[];
}>();

const emit = defineEmits<{ remover: [chave: string]; limpar: []; anotar: [chave: string, texto: string] }>();

const contagem = computed(() => contarPorTipo(props.carta));
const media = computed(() => mediaNotas(props.carta));
</script>

<template>
  <section class="panel carta" aria-labelledby="titulo-carta">
    <div class="side-head">
      <h2 id="titulo-carta">📜 Minha carta</h2>
      <span class="count">{{ carta.length }} {{ carta.length === 1 ? "vinho" : "vinhos" }}</span>
    </div>
    <p v-if="!carta.length" class="empty-side muted">
      Sua carta está vazia. Use “+ Carta” em um vinho para guardar seus rótulos favoritos aqui.
    </p>
    <template v-else>
      <div class="carta-stats">
        <span>🍷 {{ contagem.tinto }} {{ contagem.tinto === 1 ? "tinto" : "tintos" }}</span>
        <span>🥂 {{ contagem.branco }} {{ contagem.branco === 1 ? "branco" : "brancos" }}</span>
        <span>🍾 {{ contagem.espumante }} {{ contagem.espumante === 1 ? "espumante" : "espumantes" }}</span>
        <span class="muted">média ★ {{ formatarNota(media) }}</span>
      </div>
      <ul class="carta-list">
        <li v-for="item in carta" :key="item.chave" class="carta-item">
          <div class="carta-row">
            <img v-if="item.imagem" :src="item.imagem" alt="" loading="lazy" />
            <div class="carta-info">
              <span class="carta-nome">{{ iconeTipo(item.tipo) }} {{ item.nome }}</span>
              <small class="muted">{{ item.vinicola }} · ★ {{ formatarNota(item.nota) }}</small>
            </div>
            <button type="button" class="icon-btn" :aria-label="`Remover ${item.nome} da carta`" @click="emit('remover', item.chave)">✕</button>
          </div>
          <input
            type="text"
            class="nota-pessoal"
            :value="item.observacao"
            maxlength="120"
            placeholder="Anotação pessoal (ocasião, harmonização…)"
            :aria-label="`Anotação para ${item.nome}`"
            @input="emit('anotar', item.chave, ($event.target as HTMLInputElement).value)"
          />
        </li>
      </ul>
      <button type="button" class="link-btn" @click="emit('limpar')">Limpar carta</button>
    </template>
  </section>
</template>
