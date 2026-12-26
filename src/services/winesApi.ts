import type { TipoVinho, Vinho, VinhoApi } from "../types/vinho";
import { TIPOS, mapearVinho } from "../utils/vinho";

export const WINES_BASE = "https://api.sampleapis.com/wines";

const CAMINHOS: Record<TipoVinho, string> = { tinto: "reds", branco: "whites", espumante: "sparkling" };

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function urlTipo(tipo: TipoVinho): string {
  return `${WINES_BASE}/${CAMINHOS[tipo]}`;
}

export async function fetchTipo(tipo: TipoVinho, signal?: AbortSignal): Promise<Vinho[]> {
  let response: Response;
  try {
    response = await fetch(urlTipo(tipo), { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Sem conexão com a adega. Verifique sua internet e tente novamente.");
  }
  if (!response.ok) throw new ApiError(`Erro ${response.status} ao carregar os vinhos.`, response.status);
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiError("A resposta da adega não é um JSON válido.");
  }
  if (!Array.isArray(data)) throw new ApiError("Formato inesperado na resposta da adega.");
  return (data as VinhoApi[])
    .filter((item) => item && typeof item.id === "number" && typeof item.wine === "string")
    .map((item) => mapearVinho(item, tipo));
}

/** Carrega tintos, brancos e espumantes em paralelo. */
export async function fetchAdega(signal?: AbortSignal): Promise<Vinho[]> {
  const listas = await Promise.all(TIPOS.map((tipo) => fetchTipo(tipo, signal)));
  return listas.flat();
}
