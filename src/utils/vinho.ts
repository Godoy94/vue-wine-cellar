import type { ItemCarta, TipoVinho, Vinho, VinhoApi } from "../types/vinho";

export const TIPOS: TipoVinho[] = ["tinto", "branco", "espumante"];

const ROTULOS: Record<TipoVinho, string> = { tinto: "Tinto", branco: "Branco", espumante: "Espumante" };
const ICONES: Record<TipoVinho, string> = { tinto: "🍷", branco: "🥂", espumante: "🍾" };

const PAISES: Record<string, string> = {
  "United States": "Estados Unidos",
  France: "França",
  Italy: "Itália",
  Spain: "Espanha",
  Portugal: "Portugal",
  Argentina: "Argentina",
  Australia: "Austrália",
  "South Africa": "África do Sul",
  Germany: "Alemanha",
  Austria: "Áustria",
  Brazil: "Brasil",
  Canada: "Canadá",
  Chile: "Chile",
  "New Zealand": "Nova Zelândia",
  Hungary: "Hungria",
  Greece: "Grécia",
  Israel: "Israel",
  Lebanon: "Líbano",
  England: "Inglaterra",
  Uruguay: "Uruguai",
  Mexico: "México",
  Croatia: "Croácia",
  Slovenia: "Eslovênia",
  Romania: "Romênia",
  Moldova: "Moldávia",
  Georgia: "Geórgia",
  Switzerland: "Suíça",
  China: "China",
  Japan: "Japão",
};

export function rotuloTipo(tipo: TipoVinho): string {
  return ROTULOS[tipo];
}

export function iconeTipo(tipo: TipoVinho): string {
  return ICONES[tipo];
}

export function traduzirPais(pais: string): string {
  return PAISES[pais] ?? pais;
}

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Separa "Spain\n·\nEmpordà" em país e região. */
export function separarLocal(location: string | undefined): { pais: string; regiao: string } {
  if (!location) return { pais: "Origem não informada", regiao: "" };
  const partes = location
    .split(/[\n·]/)
    .map((p) => p.trim())
    .filter(Boolean);
  return { pais: traduzirPais(partes[0] ?? "Origem não informada"), regiao: partes.slice(1).join(" · ") };
}

export function extrairNumero(texto: string | undefined): number {
  if (!texto) return 0;
  const m = /\d+(?:[.,]\d+)?/.exec(texto);
  return m ? Number(m[0].replace(",", ".")) : 0;
}

export function mapearVinho(item: VinhoApi, tipo: TipoVinho): Vinho {
  const { pais, regiao } = separarLocal(item.location);
  return {
    chave: `${tipo}-${item.id}`,
    id: item.id,
    tipo,
    vinicola: item.winery ?? "",
    nome: item.wine ?? "",
    nota: extrairNumero(item.rating?.average),
    avaliacoes: extrairNumero(item.rating?.reviews),
    pais,
    regiao,
    imagem: item.image ?? "",
  };
}

export function formatarNota(nota: number): string {
  return nota.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function formatarAvaliacoes(n: number): string {
  return `${n.toLocaleString("pt-BR")} ${n === 1 ? "avaliação" : "avaliações"}`;
}

export interface FiltrosVinho {
  busca: string;
  tipo: TipoVinho | "todos";
  notaMinima: number;
  pais: string;
}

export function filtrarVinhos(vinhos: Vinho[], f: FiltrosVinho): Vinho[] {
  const termo = normalizar(f.busca);
  return vinhos.filter((v) => {
    if (f.tipo !== "todos" && v.tipo !== f.tipo) return false;
    if (v.nota < f.notaMinima) return false;
    if (f.pais && v.pais !== f.pais) return false;
    if (!termo) return true;
    return normalizar(`${v.vinicola} ${v.nome} ${v.regiao} ${v.pais}`).includes(termo);
  });
}

export type OrdenacaoVinho = "nota" | "avaliacoes" | "nome" | "vinicola";

export function ordenarVinhos(vinhos: Vinho[], ordem: OrdenacaoVinho): Vinho[] {
  const lista = [...vinhos];
  if (ordem === "avaliacoes") return lista.sort((a, b) => b.avaliacoes - a.avaliacoes || b.nota - a.nota);
  if (ordem === "nome") return lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  if (ordem === "vinicola") return lista.sort((a, b) => a.vinicola.localeCompare(b.vinicola, "pt-BR") || a.nome.localeCompare(b.nome, "pt-BR"));
  return lista.sort((a, b) => b.nota - a.nota || b.avaliacoes - a.avaliacoes);
}

export function paisesDisponiveis(vinhos: Vinho[]): string[] {
  return [...new Set(vinhos.map((v) => v.pais))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function paginar<T>(lista: T[], pagina: number, porPagina: number): T[] {
  const inicio = (pagina - 1) * porPagina;
  return lista.slice(inicio, inicio + porPagina);
}

export function totalPaginas(total: number, porPagina: number): number {
  return Math.max(1, Math.ceil(total / porPagina));
}

export function naCarta(carta: ItemCarta[], chave: string): boolean {
  return carta.some((i) => i.chave === chave);
}

export function alternarCarta(carta: ItemCarta[], vinho: Vinho): ItemCarta[] {
  if (naCarta(carta, vinho.chave)) return carta.filter((i) => i.chave !== vinho.chave);
  return [
    ...carta,
    {
      chave: vinho.chave,
      tipo: vinho.tipo,
      vinicola: vinho.vinicola,
      nome: vinho.nome,
      nota: vinho.nota,
      pais: vinho.pais,
      regiao: vinho.regiao,
      imagem: vinho.imagem,
      observacao: "",
    },
  ];
}

export function mediaNotas(vinhos: { nota: number }[]): number {
  if (!vinhos.length) return 0;
  return Math.round((vinhos.reduce((s, v) => s + v.nota, 0) / vinhos.length) * 100) / 100;
}

export function contarPorTipo(carta: ItemCarta[]): Record<TipoVinho, number> {
  const contagem: Record<TipoVinho, number> = { tinto: 0, branco: 0, espumante: 0 };
  for (const i of carta) contagem[i.tipo] += 1;
  return contagem;
}
