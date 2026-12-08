import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../src/config/constants.js";
import { calculatePricing } from "../src/core/pricing.js";
import { buildQuoteExport, EXPORT_VERSION } from "../src/services/quoteExport.js";

function makeQuote({ depreciation = { percent: 100, manualValue: null }, quantity = 3 } = {}) {
  const job = { name: "Suporte", weightGrams: 120, hours: 3.9, quantity, otherCosts: 0 };
  const markup = 100;
  const pricing = calculatePricing({ ...job, depreciation, markup }, DEFAULT_SETTINGS);
  return { job, settings: DEFAULT_SETTINGS, depreciation, markup, pricing, createdAt: new Date(2026, 11, 7, 21, 5, 9) };
}

describe("buildQuoteExport", () => {
  it("exporta dados da peça, valores por peça e do lote arredondados em centavos", () => {
    const data = buildQuoteExport(makeQuote());

    expect(data.versao).toBe(EXPORT_VERSION);
    expect(data.geradoEm).toMatch(/^2026-12-07T21:05:09[+-]\d{2}:\d{2}$/);
    expect(data.peca).toEqual({
      nome: "Suporte",
      pesoGramas: 120,
      tempoHoras: 3.9,
      quantidade: 3,
      outrosCustosPorPeca: 0,
    });
    expect(data.custosPorPeca).toMatchObject({ filamento: 14.4, energia: 0.48, maquina: 3.51, total: 22.86 });
    expect(data.porPeca).toEqual({
      custo: 22.86,
      imposto: 2.92,
      lucro: 22.86,
      precoVenda: 48.65,
      precoMinimo: 24.32,
    });
    expect(data.lote).toEqual({ quantidade: 3, custo: 68.59, imposto: 8.76, lucro: 68.59, precoVenda: 145.94 });
    expect(data.valoresFixos.impostoPercentual).toBe(6);
  });

  it("registra a depreciação em percentual ou em valor fixo, nunca os dois", () => {
    const byPercent = buildQuoteExport(makeQuote({ depreciation: { percent: 50, manualValue: null } }));
    const byValue = buildQuoteExport(makeQuote({ depreciation: { percent: 50, manualValue: 2.5 } }));

    expect(byPercent.opcoes).toMatchObject({ depreciacaoPercentual: 50, depreciacaoValorFixo: null });
    expect(byValue.opcoes).toMatchObject({ depreciacaoPercentual: null, depreciacaoValorFixo: 2.5 });
  });

  it("gera JSON válido", () => {
    const text = JSON.stringify(buildQuoteExport(makeQuote()));
    expect(JSON.parse(text).porPeca.precoVenda).toBe(48.65);
  });
});
