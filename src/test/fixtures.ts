import { vi } from "vitest";
import type { VinhoApi } from "../types/vinho";

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status >= 200 && status < 300, status, json: async () => body } as unknown as Response;
}

function vinho(id: number, winery: string, wine: string, average: string, reviews: string, location: string): VinhoApi {
  return { id, winery, wine, rating: { average, reviews }, location, image: `https://img.test/${id}.png` };
}

export const TINTOS: VinhoApi[] = [
  vinho(1, "Maselva", "Emporda 2012", "4.9", "88 ratings", "Spain\n·\nEmpordà"),
  vinho(2, "Ernesto Ruffo", "Amarone della Valpolicella Riserva N.V.", "4.9", "75 ratings", "Italy\n·\nAmarone della Valpolicella"),
  vinho(3, "Cartuxa", "Pêra-Manca Tinto 1990", "4.8", "72 ratings", "Portugal\n·\nAlentejo"),
  vinho(4, "Schrader", "Cabernet Sauvignon RBS 2015", "4.7", "20 ratings", "United States\n·\nOakville"),
];

export const BRANCOS: VinhoApi[] = [
  vinho(1, "Domaine de La Romanée-Conti", "Montrachet Grand Cru 2010", "4.9", "37 ratings", "France\n·\nMontrachet Grand Cru"),
  vinho(2, "Casa Valduga", "Chardonnay 2020", "4.5", "12 ratings", "Brazil\n·\nVale dos Vinhedos"),
  vinho(3, "Dr. Loosen", "Riesling 2019", "4.6", "50 ratings", "Germany\n·\nMosel"),
];

export const ESPUMANTES: VinhoApi[] = [
  vinho(1, "Krug", "Clos d'Ambonnay Brut Champagne 1995", "4.9", "92 ratings", "France\n·\nChampagne"),
  vinho(2, "Dom Pérignon", "P2 Plénitude Brut Champagne 1995", "4.9", "69 ratings", "France\n·\nChampagne"),
  vinho(3, "Cave Geisse", "Brut 2018", "4.7", "15 ratings", "Brazil\n·\nPinto Bandeira"),
];

export function mockWinesFetch(options: { status?: number; falhar?: boolean } = {}) {
  return vi.fn(async (input: string | URL | Request) => {
    if (options.falhar) throw new TypeError("offline");
    if (options.status && options.status >= 400) return jsonResponse({}, options.status);
    const url = String(input);
    if (url.endsWith("/wines/reds")) return jsonResponse(TINTOS);
    if (url.endsWith("/wines/whites")) return jsonResponse(BRANCOS);
    if (url.endsWith("/wines/sparkling")) return jsonResponse(ESPUMANTES);
    return jsonResponse({}, 404);
  });
}
