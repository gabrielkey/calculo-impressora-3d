/**
 * Regras de cálculo do custo e do preço de venda.
 * Funções puras: não tocam no DOM, então dá para testar isoladamente (tests/pricing.test.js).
 */

/** Usado quando o peso do rolo informado é zero ou negativo. */
const FALLBACK_SPOOL_WEIGHT_G = 1000;
/** Usado quando a vida útil informada é zero ou negativa (evita divisão por zero). */
const FALLBACK_LIFESPAN_H = 1;
/** Limite (exclusivo) da alíquota: com 100% de imposto não existe preço que pague o custo. */
export const MAX_TAX_RATE = 100;

/**
 * @typedef {object} Settings
 * @property {number} spoolPrice      R$ por rolo
 * @property {number} spoolWeight     gramas por rolo
 * @property {number} energyRate      R$ por kWh
 * @property {number} printerPower    watts
 * @property {number} printerPrice    R$
 * @property {number} printerLifespan horas
 * @property {number} packagingCost   R$ por peça
 * @property {number} failureRate     %
 * @property {number} taxRate         % sobre o preço de venda
 */

/**
 * @typedef {object} Depreciation
 * @property {number} percent             Quanto da depreciação cheia entra na peça (0–100).
 * @property {number | null} manualValue  Valor fixo em R$ por peça; quando definido, ignora `percent`.
 */

/**
 * @typedef {object} PricingInput
 * @property {number} weightGrams
 * @property {number} hours
 * @property {number} quantity
 * @property {number} [otherCosts]  R$ por peça (ímãs, tinta, parafusos…); padrão 0.
 * @property {Depreciation} depreciation
 * @property {number} markup  % sobre o custo
 */

/**
 * @typedef {object} Pricing
 * @property {{filament: number, energy: number, machine: number, failure: number, packaging: number, other: number}} costs
 * @property {number} energyKwh
 * @property {number} unitCost        Custo de produção de uma peça (sem imposto).
 * @property {number} unitPrice       Preço de venda, já com imposto.
 * @property {number} unitTax         Imposto pago sobre o preço de venda.
 * @property {number} unitProfit      Lucro líquido, depois de pagar custo e imposto.
 * @property {number} breakEvenPrice  Preço mínimo que cobre custo e imposto (lucro zero).
 * @property {{cost: number, price: number, profit: number, tax: number}} batch  Totais para a quantidade pedida.
 */

/**
 * Calcula quanto custa uma peça e por quanto vendê-la.
 *
 * custo   = filamento + energia + máquina + falha + embalagem + outros
 * falha   = (filamento + energia + máquina) × taxa de falha
 * preço   = custo × (1 + markup) ÷ (1 − alíquota)
 * imposto = preço × alíquota
 *
 * O imposto incide sobre o preço de venda inteiro (como no Simples Nacional), por isso o
 * preço é dividido por (1 − alíquota): depois de pagar o imposto, o lucro do markup fica intacto.
 *
 * @param {PricingInput} input
 * @param {Settings} settings
 * @returns {Pricing}
 * @throws {RangeError} Se a alíquota for de 100% ou mais.
 */
export function calculatePricing({ weightGrams, hours, quantity, otherCosts = 0, depreciation, markup }, settings) {
  if (settings.taxRate >= MAX_TAX_RATE) {
    throw new RangeError(`A alíquota de imposto precisa ser menor que ${MAX_TAX_RATE}%.`);
  }

  const spoolWeight = settings.spoolWeight > 0 ? settings.spoolWeight : FALLBACK_SPOOL_WEIGHT_G;
  const lifespan = settings.printerLifespan > 0 ? settings.printerLifespan : FALLBACK_LIFESPAN_H;

  const energyKwh = (settings.printerPower / 1000) * hours;
  const fullDepreciation = hours * (settings.printerPrice / lifespan);

  const filament = (weightGrams / spoolWeight) * settings.spoolPrice;
  const energy = energyKwh * settings.energyRate;
  const machine = depreciation.manualValue ?? fullDepreciation * (depreciation.percent / 100);

  const productionCost = filament + energy + machine;
  const failure = productionCost * (settings.failureRate / 100);
  const packaging = settings.packagingCost;
  const other = otherCosts;

  const unitCost = productionCost + failure + packaging + other;

  const taxShare = settings.taxRate / 100;
  const priceBeforeTax = unitCost * (1 + markup / 100);
  const unitPrice = priceBeforeTax / (1 - taxShare);
  const unitTax = unitPrice * taxShare;
  const unitProfit = priceBeforeTax - unitCost;
  const breakEvenPrice = unitCost / (1 - taxShare);

  return {
    costs: { filament, energy, machine, failure, packaging, other },
    energyKwh,
    unitCost,
    unitPrice,
    unitTax,
    unitProfit,
    breakEvenPrice,
    batch: {
      cost: unitCost * quantity,
      price: unitPrice * quantity,
      profit: unitProfit * quantity,
      tax: unitTax * quantity,
    },
  };
}
