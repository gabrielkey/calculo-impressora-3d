/**
 * Regras de cálculo do custo e do preço de venda.
 * Funções puras: não tocam no DOM, então dá para testar isoladamente (tests/pricing.test.js).
 */

/** Usado quando o peso do rolo informado é zero ou negativo. */
const FALLBACK_SPOOL_WEIGHT_G = 1000;
/** Usado quando a vida útil informada é zero ou negativa (evita divisão por zero). */
const FALLBACK_LIFESPAN_H = 1;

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
 * @property {Depreciation} depreciation
 * @property {number} markup  % sobre o custo
 */

/**
 * @typedef {object} Pricing
 * @property {{filament: number, energy: number, machine: number, failure: number, packaging: number}} costs
 * @property {number} energyKwh
 * @property {number} unitCost
 * @property {number} unitPrice
 * @property {number} unitProfit
 * @property {{cost: number, price: number, profit: number}} batch  Totais para a quantidade pedida.
 */

/**
 * Calcula quanto custa uma peça e por quanto vendê-la.
 *
 * custo = filamento + energia + máquina + falha + embalagem
 * falha = (filamento + energia + máquina) × taxa de falha
 * preço = custo × (1 + markup)
 *
 * @param {PricingInput} input
 * @param {Settings} settings
 * @returns {Pricing}
 */
export function calculatePricing({ weightGrams, hours, quantity, depreciation, markup }, settings) {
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

  const unitCost = productionCost + failure + packaging;
  const unitPrice = unitCost * (1 + markup / 100);
  const unitProfit = unitPrice - unitCost;

  return {
    costs: { filament, energy, machine, failure, packaging },
    energyKwh,
    unitCost,
    unitPrice,
    unitProfit,
    batch: {
      cost: unitCost * quantity,
      price: unitPrice * quantity,
      profit: unitProfit * quantity,
    },
  };
}
