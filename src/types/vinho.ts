export type TipoVinho = "tinto" | "branco" | "espumante";

export interface VinhoApi {
  id: number;
  winery: string;
  wine: string;
  rating?: { average?: string; reviews?: string };
  location?: string;
  image?: string;
}

export interface Vinho {
  chave: string;
  id: number;
  tipo: TipoVinho;
  vinicola: string;
  nome: string;
  nota: number;
  avaliacoes: number;
  pais: string;
  regiao: string;
  imagem: string;
}

export interface ItemCarta {
  chave: string;
  tipo: TipoVinho;
  vinicola: string;
  nome: string;
  nota: number;
  pais: string;
  regiao: string;
  imagem: string;
  observacao: string;
}
