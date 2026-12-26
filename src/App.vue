<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import CartaPanel from "./components/CartaPanel.vue";
import Paginacao from "./components/Paginacao.vue";
import StatePanel from "./components/StatePanel.vue";
import VinhoCard from "./components/VinhoCard.vue";
import { useLocalStorage } from "./composables/useLocalStorage";
import { fetchAdega } from "./services/winesApi";
import type { ItemCarta, TipoVinho, Vinho } from "./types/vinho";
import {
  TIPOS,
  alternarCarta,
  filtrarVinhos,
  iconeTipo,
  mediaNotas,
  naCarta,
  ordenarVinhos,
  paginar,
  paisesDisponiveis,
  rotuloTipo,
  totalPaginas,
  type OrdenacaoVinho,
} from "./utils/vinho";

const POR_PAGINA = 12;
const NOTAS = [0, 4.5, 4.6, 4.7, 4.8, 4.9];

const adega = ref<Vinho[]>([]);
const carregando = ref(true);
const erro = ref<string | null>(null);

const busca = ref("");
const tipo = ref<TipoVinho | "todos">("todos");
const notaMinima = ref(0);
const pais = ref("");
const ordem = ref<OrdenacaoVinho>("nota");
const pagina = ref(1);
const somenteCarta = ref(false);

const carta = useLocalStorage<ItemCarta[]>("wine-cellar:carta", []);

const paises = computed(() => paisesDisponiveis(adega.value));
const filtrados = computed(() => {
  const base = somenteCarta.value ? adega.value.filter((v) => naCarta(carta.value, v.chave)) : adega.value;
  return ordenarVinhos(
    filtrarVinhos(base, { busca: busca.value, tipo: tipo.value, notaMinima: notaMinima.value, pais: pais.value }),
    ordem.value,
  );
});
const paginas = computed(() => totalPaginas(filtrados.value.length, POR_PAGINA));
const visiveis = computed(() => paginar(filtrados.value, pagina.value, POR_PAGINA));
const filtrosAtivos = computed(
  () => !!busca.value || tipo.value !== "todos" || notaMinima.value > 0 || !!pais.value || somenteCarta.value,
);

const resumo = computed(() =>
  TIPOS.map((t) => {
    const lista = adega.value.filter((v) => v.tipo === t);
    return { tipo: t, total: lista.length, media: mediaNotas(lista) };
  }),
);

watch([busca, tipo, notaMinima, pais, ordem, somenteCarta], () => {
  pagina.value = 1;
});

async function carregar() {
  carregando.value = true;
  erro.value = null;
  try {
    adega.value = await fetchAdega();
  } catch (err) {
    erro.value = err instanceof Error ? err.message : "Erro ao carregar a adega.";
  } finally {
    carregando.value = false;
  }
}

function limparFiltros() {
  busca.value = "";
  tipo.value = "todos";
  notaMinima.value = 0;
  pais.value = "";
  somenteCarta.value = false;
}

function alternar(vinho: Vinho) {
  carta.value = alternarCarta(carta.value, vinho);
}

function anotar(chave: string, texto: string) {
  carta.value = carta.value.map((i) => (i.chave === chave ? { ...i, observacao: texto } : i));
}

function mudarPagina(p: number) {
  pagina.value = Math.min(Math.max(1, p), paginas.value);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

onMounted(carregar);
</script>

<template>
  <div class="app-shell">
    <header class="hero">
      <div class="hero-inner">
        <div class="brand">
          <span class="logo" aria-hidden="true">🍷</span>
          <div>
            <h1>Wine Cellar</h1>
            <p class="subtitle">Adega virtual pesquisável · tintos, brancos e espumantes</p>
          </div>
        </div>
        <div v-if="adega.length" class="hero-stats">
          <span><strong>{{ adega.length.toLocaleString("pt-BR") }}</strong> rótulos</span>
          <span v-for="r in resumo" :key="r.tipo">{{ iconeTipo(r.tipo) }} <strong>{{ r.total }}</strong> {{ rotuloTipo(r.tipo).toLowerCase() }}s</span>
        </div>
      </div>
    </header>

    <main class="layout">
      <div class="main-col">
        <section class="panel filters" aria-label="Filtros da adega">
          <div class="field field-search">
            <label for="busca-vinho">Buscar</label>
            <input id="busca-vinho" v-model="busca" type="search" placeholder="Vinícola, vinho, região ou país" autocomplete="off" />
          </div>
          <div class="field field-tipo">
            <span class="label" id="rotulo-tipo">Tipo</span>
            <div class="segmented" role="group" aria-labelledby="rotulo-tipo">
              <button type="button" :class="{ ativo: tipo === 'todos' }" :aria-pressed="tipo === 'todos'" @click="tipo = 'todos'">Todos</button>
              <button
                v-for="t in TIPOS"
                :key="t"
                type="button"
                :class="{ ativo: tipo === t }"
                :aria-pressed="tipo === t"
                @click="tipo = t"
              >
                {{ iconeTipo(t) }} {{ rotuloTipo(t) }}
              </button>
            </div>
          </div>
          <div class="field">
            <label for="nota-minima">Nota mínima</label>
            <select id="nota-minima" v-model.number="notaMinima">
              <option v-for="n in NOTAS" :key="n" :value="n">{{ n === 0 ? "Qualquer nota" : `★ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 1 })} ou mais` }}</option>
            </select>
          </div>
          <div class="field">
            <label for="filtro-pais">País</label>
            <select id="filtro-pais" v-model="pais">
              <option value="">Todos os países</option>
              <option v-for="p in paises" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
          <div class="field">
            <label for="ordem-vinhos">Ordenar</label>
            <select id="ordem-vinhos" v-model="ordem">
              <option value="nota">Maior nota</option>
              <option value="avaliacoes">Mais avaliados</option>
              <option value="nome">Nome do vinho</option>
              <option value="vinicola">Vinícola</option>
            </select>
          </div>
          <div class="field field-actions">
            <button
              type="button"
              class="btn"
              :class="{ ativo: somenteCarta }"
              :aria-pressed="somenteCarta"
              @click="somenteCarta = !somenteCarta"
            >
              📜 Só minha carta
            </button>
            <button v-if="filtrosAtivos" type="button" class="link-btn" @click="limparFiltros">Limpar filtros</button>
          </div>
        </section>

        <section class="cellar" aria-labelledby="titulo-adega" aria-live="polite">
          <div class="cellar-head">
            <h2 id="titulo-adega">Adega</h2>
            <span v-if="!carregando && !erro" class="muted">
              {{ filtrados.length.toLocaleString("pt-BR") }} de {{ adega.length.toLocaleString("pt-BR") }} rótulos · página {{ pagina }} de {{ paginas }}
            </span>
          </div>
          <StatePanel v-if="carregando" kind="loading" message="Abrindo a adega…" />
          <StatePanel v-else-if="erro" kind="error" :message="erro" @retry="carregar" />
          <StatePanel v-else-if="!adega.length" kind="empty" message="A adega está vazia no momento." />
          <div v-else-if="!filtrados.length" class="panel">
            <StatePanel
              kind="empty"
              :message="somenteCarta && !carta.length ? 'Sua carta ainda não tem vinhos.' : 'Nenhum vinho encontrado com esses filtros.'"
            />
            <div class="center"><button type="button" class="btn" @click="limparFiltros">Limpar filtros</button></div>
          </div>
          <template v-else>
            <div class="wine-grid">
              <VinhoCard
                v-for="vinho in visiveis"
                :key="vinho.chave"
                :vinho="vinho"
                :na-carta="naCarta(carta, vinho.chave)"
                @alternar="alternar"
              />
            </div>
            <Paginacao :pagina="pagina" :total="paginas" @mudar="mudarPagina" />
          </template>
        </section>
      </div>

      <aside class="side-col">
        <CartaPanel
          :carta="carta"
          @remover="(chave) => (carta = carta.filter((i) => i.chave !== chave))"
          @limpar="carta = []"
          @anotar="anotar"
        />
      </aside>
    </main>

    <footer class="footer">
      Dados de <a href="https://sampleapis.com/api-list/wines" target="_blank" rel="noopener">SampleAPIs Wines</a> · Projeto de portfólio em Vue 3.5 + TypeScript
    </footer>
  </div>
</template>
