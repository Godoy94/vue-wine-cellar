import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse, mockWinesFetch } from "../test/fixtures";
import { ApiError, fetchAdega, fetchTipo, urlTipo } from "./winesApi";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("services/winesApi", () => {
  it("monta as URLs por tipo", () => {
    expect(urlTipo("tinto")).toBe("https://api.sampleapis.com/wines/reds");
    expect(urlTipo("branco")).toBe("https://api.sampleapis.com/wines/whites");
    expect(urlTipo("espumante")).toBe("https://api.sampleapis.com/wines/sparkling");
  });

  it("carrega um tipo mapeado", async () => {
    vi.stubGlobal("fetch", mockWinesFetch());
    const brancos = await fetchTipo("branco");
    expect(brancos).toHaveLength(3);
    expect(brancos[1]).toMatchObject({ tipo: "branco", pais: "Brasil" });
  });

  it("carrega a adega completa", async () => {
    const fetchMock = mockWinesFetch();
    vi.stubGlobal("fetch", fetchMock);
    expect(await fetchAdega()).toHaveLength(10);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("trata erro HTTP e falha de rede", async () => {
    vi.stubGlobal("fetch", mockWinesFetch({ status: 500 }));
    await expect(fetchAdega()).rejects.toThrow(/Erro 500/);
    vi.stubGlobal("fetch", mockWinesFetch({ falhar: true }));
    await expect(fetchTipo("tinto")).rejects.toThrow(ApiError);
  });

  it("rejeita formato inesperado", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({})));
    await expect(fetchTipo("tinto")).rejects.toThrow(/Formato inesperado/);
  });
});
