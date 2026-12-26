import { describe, expect, it } from "vitest";
import { BRANCOS, ESPUMANTES, TINTOS } from "../test/fixtures";
import type { Vinho } from "../types/vinho";
import {
  alternarCarta,
  contarPorTipo,
  extrairNumero,
  filtrarVinhos,
  formatarAvaliacoes,
  formatarNota,
  mapearVinho,
  mediaNotas,
  naCarta,
  ordenarVinhos,
  paginar,
  paisesDisponiveis,
  separarLocal,
  totalPaginas,
  traduzirPais,
} from "./vinho";

const vinhos: Vinho[] = [
  ...TINTOS.map((v) => mapearVinho(v, "tinto")),
  ...BRANCOS.map((v) => mapearVinho(v, "branco")),
  ...ESPUMANTES.map((v) => mapearVinho(v, "espumante")),
];
const base = { busca: "", tipo: "todos" as const, notaMinima: 0, pais: "" };

describe("utils/vinho", () => {
  it("separa país e região e traduz o país", () => {
    expect(separarLocal("Spain\n·\nEmpordà")).toEqual({ pais: "Espanha", regiao: "Empordà" });
    expect(separarLocal(undefined)).toEqual({ pais: "Origem não informada", regiao: "" });
    expect(traduzirPais("Narnia")).toBe("Narnia");
  });

  it("extrai números de textos da API", () => {
    expect(extrairNumero("4.9")).toBe(4.9);
    expect(extrairNumero("88 ratings")).toBe(88);
    expect(extrairNumero(undefined)).toBe(0);
  });

  it("mapeia vinhos com chave única por tipo", () => {
    const tinto = mapearVinho(TINTOS[0], "tinto");
    const branco = mapearVinho(BRANCOS[0], "branco");
    expect(tinto.chave).toBe("tinto-1");
    expect(branco.chave).toBe("branco-1");
    expect(tinto).toMatchObject({ vinicola: "Maselva", nota: 4.9, avaliacoes: 88, pais: "Espanha", regiao: "Empordà" });
  });

  it("formata notas e avaliações em pt-BR", () => {
    expect(formatarNota(4.9)).toBe("4,9");
    expect(formatarAvaliacoes(1)).toBe("1 avaliação");
    expect(formatarAvaliacoes(88)).toBe("88 avaliações");
  });

  it("filtra por tipo, nota mínima e país", () => {
    expect(filtrarVinhos(vinhos, base)).toHaveLength(10);
    expect(filtrarVinhos(vinhos, { ...base, tipo: "espumante" })).toHaveLength(3);
    expect(filtrarVinhos(vinhos, { ...base, notaMinima: 4.9 })).toHaveLength(5);
    expect(filtrarVinhos(vinhos, { ...base, pais: "Brasil" }).map((v) => v.vinicola)).toEqual(["Casa Valduga", "Cave Geisse"]);
  });

  it("busca por vinícola, vinho ou região ignorando acentos", () => {
    expect(filtrarVinhos(vinhos, { ...base, busca: "emporda" })).toHaveLength(1);
    expect(filtrarVinhos(vinhos, { ...base, busca: "champagne" })).toHaveLength(2);
    expect(filtrarVinhos(vinhos, { ...base, busca: "pera-manca" })[0].vinicola).toBe("Cartuxa");
  });

  it("ordena por nota, avaliações, nome e vinícola", () => {
    expect(ordenarVinhos(vinhos, "avaliacoes")[0].vinicola).toBe("Krug");
    expect(ordenarVinhos(vinhos, "nota")[0].nota).toBe(4.9);
    expect(ordenarVinhos(vinhos, "vinicola")[0].vinicola).toBe("Cartuxa");
    expect(ordenarVinhos(vinhos, "nome")[0].nome.startsWith("Amarone")).toBe(true);
  });

  it("lista países disponíveis e pagina", () => {
    expect(paisesDisponiveis(vinhos)).toEqual(["Alemanha", "Brasil", "Espanha", "Estados Unidos", "França", "Itália", "Portugal"]);
    expect(paginar([1, 2, 3, 4, 5], 2, 2)).toEqual([3, 4]);
    expect(totalPaginas(10, 12)).toBe(1);
    expect(totalPaginas(25, 12)).toBe(3);
    expect(totalPaginas(0, 12)).toBe(1);
  });

  it("alterna itens da carta e calcula estatísticas", () => {
    const carta = alternarCarta([], vinhos[0]);
    expect(naCarta(carta, "tinto-1")).toBe(true);
    const duas = alternarCarta(carta, vinhos[7]);
    expect(contarPorTipo(duas)).toEqual({ tinto: 1, branco: 0, espumante: 1 });
    expect(mediaNotas(duas)).toBe(4.9);
    expect(alternarCarta(duas, vinhos[0])).toHaveLength(1);
    expect(mediaNotas([])).toBe(0);
  });
});
