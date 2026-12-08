import { toLocalIsoString } from "../utils/date.js";

/** Versão do formato do arquivo. Aumente quando mudar a estrutura, para quem for ler saber. */
export const EXPORT_VERSION = 1;

/**
 * Monta o orçamento no formato do arquivo JSON exportado (chaves em português).
 * Valores em reais saem arredondados para centavos, como aparecem na tela.
 *
 * @param {import("../ui/resultView.js").Quote} quote
 * @returns {object}
 */
export function buildQuoteExport({ job, settings, depreciation, markup, pricing, createdAt }) {
  const { costs, batch } = pricing;

  return {
    versao: EXPORT_VERSION,
    geradoEm: toLocalIsoString(createdAt),
    peca: {
      nome: job.name,
      pesoGramas: job.weightGrams,
      tempoHoras: round(job.hours, 4),
      quantidade: job.quantity,
      outrosCustosPorPeca: money(job.otherCosts),
    },
    opcoes: {
      // Só um dos dois vale: o valor fixo em R$, quando informado, substitui o percentual.
      depreciacaoPercentual: depreciation.manualValue === null ? depreciation.percent : null,
      depreciacaoValorFixo: depreciation.manualValue === null ? null : money(depreciation.manualValue),
      markupPercentual: markup,
    },
    valoresFixos: {
      precoRolo: settings.spoolPrice,
      pesoRoloGramas: settings.spoolWeight,
      tarifaKwh: settings.energyRate,
      potenciaWatts: settings.printerPower,
      valorImpressora: settings.printerPrice,
      vidaUtilHoras: settings.printerLifespan,
      embalagemPorPeca: settings.packagingCost,
      taxaFalhaPercentual: settings.failureRate,
      impostoPercentual: settings.taxRate,
    },
    custosPorPeca: {
      filamento: money(costs.filament),
      energia: money(costs.energy),
      energiaKwh: round(pricing.energyKwh, 3),
      maquina: money(costs.machine),
      falhaERetrabalho: money(costs.failure),
      embalagem: money(costs.packaging),
      outros: money(costs.other),
      total: money(pricing.unitCost),
    },
    porPeca: {
      custo: money(pricing.unitCost),
      imposto: money(pricing.unitTax),
      lucro: money(pricing.unitProfit),
      precoVenda: money(pricing.unitPrice),
      precoMinimo: money(pricing.breakEvenPrice),
    },
    lote: {
      quantidade: job.quantity,
      custo: money(batch.cost),
      imposto: money(batch.tax),
      lucro: money(batch.profit),
      precoVenda: money(batch.price),
    },
  };
}

function money(value) {
  return round(value, 2);
}

function round(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
