import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App.vue";
import { jsonResponse, mockWinesFetch, TINTOS } from "./test/fixtures";

type Wrapper = ReturnType<typeof mount>;

async function mountApp() {
  const wrapper = mount(App);
  await flushPromises();
  return wrapper;
}

function nomes(wrapper: Wrapper): string[] {
  return wrapper.findAll(".wine-card .wine-name").map((h) => h.text());
}

async function clicarTipo(wrapper: Wrapper, texto: string) {
  await wrapper.findAll(".segmented button").find((b) => b.text().includes(texto))!.trigger("click");
}

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("fetch", mockWinesFetch());
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("App — Wine Cellar", () => {
  it("carrega tintos, brancos e espumantes", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find("h1").text()).toBe("Wine Cellar");
    expect(wrapper.findAll(".wine-card")).toHaveLength(10);
    expect(wrapper.find(".hero-stats").text()).toContain("10 rótulos");
    expect(wrapper.find(".hero-stats").text()).toContain("4 tintos");
  });

  it("mostra o estado de carregamento", async () => {
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));
    const wrapper = mount(App);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(".state-loading").exists()).toBe(true);
  });

  it("mostra erro e permite tentar novamente", async () => {
    vi.stubGlobal("fetch", mockWinesFetch({ falhar: true }));
    const wrapper = await mountApp();
    expect(wrapper.find(".state-error").text()).toContain("Sem conexão");
    vi.stubGlobal("fetch", mockWinesFetch());
    await wrapper.find(".state-error button").trigger("click");
    await flushPromises();
    expect(wrapper.findAll(".wine-card")).toHaveLength(10);
  });

  it("filtra por tipo de vinho", async () => {
    const wrapper = await mountApp();
    await clicarTipo(wrapper, "Espumante");
    expect(wrapper.findAll(".wine-card")).toHaveLength(3);
    expect(wrapper.findAll(".badge").every((b) => b.text().includes("Espumante"))).toBe(true);
    await clicarTipo(wrapper, "Branco");
    expect(wrapper.findAll(".wine-card")).toHaveLength(3);
  });

  it("filtra por nota mínima", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#nota-minima").setValue("4.9");
    expect(wrapper.findAll(".wine-card")).toHaveLength(5);
  });

  it("filtra por país", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#filtro-pais").setValue("Brasil");
    expect(wrapper.findAll(".winery").map((w) => w.text())).toEqual(["Cave Geisse", "Casa Valduga"]);
  });

  it("busca por vinícola ou região", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-vinho").setValue("champagne");
    expect(nomes(wrapper)).toHaveLength(2);
    await wrapper.find("#busca-vinho").setValue("cartuxa");
    expect(nomes(wrapper)).toEqual(["Pêra-Manca Tinto 1990"]);
  });

  it("mostra estado vazio e limpa os filtros", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#busca-vinho").setValue("inexistente");
    expect(wrapper.find(".state-empty").text()).toContain("Nenhum vinho encontrado");
    await wrapper.find(".cellar .btn").trigger("click");
    expect(wrapper.findAll(".wine-card")).toHaveLength(10);
  });

  it("ordena pelos mais avaliados", async () => {
    const wrapper = await mountApp();
    await wrapper.find("#ordem-vinhos").setValue("avaliacoes");
    expect(wrapper.find(".wine-card .winery").text()).toBe("Krug");
  });

  it("pagina quando há muitos rótulos", async () => {
    const muitos = Array.from({ length: 30 }, (_, i) => ({ ...TINTOS[0], id: 100 + i, wine: `Tinto ${i + 1}` }));
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => (String(input).endsWith("/reds") ? jsonResponse(muitos) : jsonResponse([]))),
    );
    const wrapper = await mountApp();
    expect(wrapper.findAll(".wine-card")).toHaveLength(12);
    expect(wrapper.find(".cellar-head").text()).toContain("página 1 de 3");
    await wrapper.findAll(".pagination .btn").find((b) => b.text().includes("Próxima"))!.trigger("click");
    expect(wrapper.find(".cellar-head").text()).toContain("página 2 de 3");
    expect(nomes(wrapper)[0]).toBe("Tinto 13");
  });

  it("adiciona e remove vinhos da carta pessoal", async () => {
    const wrapper = await mountApp();
    expect(wrapper.find(".carta .empty-side").exists()).toBe(true);
    await wrapper.find('[data-chave="tinto-1"] .carta-btn').trigger("click");
    expect(wrapper.findAll(".carta-item")).toHaveLength(1);
    expect(wrapper.find(".carta-item").text()).toContain("Emporda 2012");
    expect(wrapper.find('[data-chave="tinto-1"] .carta-btn').text()).toContain("Na carta");
    expect(JSON.parse(localStorage.getItem("wine-cellar:carta") ?? "[]")).toHaveLength(1);
    await wrapper.find('[data-chave="tinto-1"] .carta-btn').trigger("click");
    expect(wrapper.find(".carta .empty-side").exists()).toBe(true);
  });

  it("salva anotações pessoais na carta", async () => {
    const wrapper = await mountApp();
    await wrapper.find('[data-chave="espumante-1"] .carta-btn').trigger("click");
    await wrapper.find(".nota-pessoal").setValue("Para o Ano Novo");
    const salvo = JSON.parse(localStorage.getItem("wine-cellar:carta") ?? "[]");
    expect(salvo[0].observacao).toBe("Para o Ano Novo");
  });

  it("restaura a carta salva, filtra só a carta e remove itens", async () => {
    localStorage.setItem(
      "wine-cellar:carta",
      JSON.stringify([
        { chave: "branco-2", tipo: "branco", vinicola: "Casa Valduga", nome: "Chardonnay 2020", nota: 4.5, pais: "Brasil", regiao: "", imagem: "", observacao: "" },
        { chave: "tinto-3", tipo: "tinto", vinicola: "Cartuxa", nome: "Pêra-Manca Tinto 1990", nota: 4.8, pais: "Portugal", regiao: "", imagem: "", observacao: "" },
      ]),
    );
    const wrapper = await mountApp();
    expect(wrapper.findAll(".carta-item")).toHaveLength(2);
    expect(wrapper.find(".carta-stats").text()).toContain("média ★ 4,7");
    await wrapper.find(".field-actions .btn").trigger("click");
    expect(wrapper.findAll(".wine-card")).toHaveLength(2);
    await wrapper.find(".carta-item .icon-btn").trigger("click");
    expect(wrapper.findAll(".carta-item")).toHaveLength(1);
    await wrapper.find(".carta .link-btn").trigger("click");
    expect(wrapper.find(".state-empty").text()).toContain("Sua carta ainda não tem vinhos");
  });
});
