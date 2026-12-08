import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "../src/config/constants.js";
import { calculatePricing } from "../src/core/pricing.js";

const job = {
  weightGrams: 120,
  hours: 3.9,
  quantity: 1,
  depreciation: { percent: 100, manualValue: null },
  markup: 100,
};

const noTax = { ...DEFAULT_SETTINGS, taxRate: 0 };

describe("calculatePricing", () => {
  it("calcula cada componente com os valores padrão", () => {
    const { costs, energyKwh, unitCost } = calculatePricing(job, DEFAULT_SETTINGS);

    expect(costs.filament).toBeCloseTo(14.4); // 120 g / 1000 g × R$ 120
    expect(energyKwh).toBeCloseTo(0.468); // 120 W × 3,9 h
    expect(costs.energy).toBeCloseTo(0.48204); // 0,468 kWh × R$ 1,03
    expect(costs.machine).toBeCloseTo(3.51); // 3,9 h × (R$ 4500 / 5000 h)
    expect(costs.failure).toBeCloseTo(1.4713632); // 8% de (filamento + energia + máquina)
    expect(costs.packaging).toBe(3);
    expect(unitCost).toBeCloseTo(22.8634032);
  });

  it("sem imposto, o preço é o custo mais o markup", () => {
    const { unitPrice, unitProfit, unitTax, breakEvenPrice, unitCost } = calculatePricing(job, noTax);
    expect(unitPrice).toBeCloseTo(45.7268064); // markup de 100%
    expect(unitProfit).toBeCloseTo(22.8634032);
    expect(unitTax).toBe(0);
    expect(breakEvenPrice).toBe(unitCost);
  });

  it("aplica 6% de imposto sobre o preço de venda sem reduzir o lucro", () => {
    const { unitCost, unitPrice, unitTax, unitProfit, breakEvenPrice } = calculatePricing(job, DEFAULT_SETTINGS);

    expect(unitPrice).toBeCloseTo(48.6455387234); // 45,7268064 ÷ 0,94
    expect(unitTax).toBeCloseTo(unitPrice * 0.06);
    expect(unitProfit).toBeCloseTo(22.8634032); // igual ao cenário sem imposto
    expect(unitCost + unitProfit + unitTax).toBeCloseTo(unitPrice);
    expect(breakEvenPrice).toBeCloseTo(24.3227693617); // custo ÷ 0,94
  });

  it("soma outros custos ao custo da peça, sem aplicar a taxa de falha", () => {
    const base = calculatePricing(job, DEFAULT_SETTINGS);
    const extra = calculatePricing({ ...job, otherCosts: 5 }, DEFAULT_SETTINGS);

    expect(base.costs.other).toBe(0);
    expect(extra.costs.other).toBe(5);
    expect(extra.costs.failure).toBe(base.costs.failure);
    expect(extra.unitCost).toBeCloseTo(base.unitCost + 5);
    expect(extra.unitPrice).toBeCloseTo(((base.unitCost + 5) * 2) / 0.94); // markup 100% + imposto 6%
  });

  it("recusa alíquota de 100% ou mais", () => {
    expect(() => calculatePricing(job, { ...DEFAULT_SETTINGS, taxRate: 100 })).toThrow(RangeError);
  });

  it("aplica o percentual de depreciação", () => {
    const { costs } = calculatePricing({ ...job, depreciation: { percent: 25, manualValue: null } }, DEFAULT_SETTINGS);
    expect(costs.machine).toBeCloseTo(3.51 * 0.25);
  });

  it("usa o valor manual de depreciação quando informado, mesmo que seja zero", () => {
    const manual = calculatePricing({ ...job, depreciation: { percent: 50, manualValue: 2 } }, DEFAULT_SETTINGS);
    const zero = calculatePricing({ ...job, depreciation: { percent: 50, manualValue: 0 } }, DEFAULT_SETTINGS);
    expect(manual.costs.machine).toBe(2);
    expect(zero.costs.machine).toBe(0);
  });

  it("multiplica os totais pela quantidade", () => {
    const { unitCost, unitPrice, unitProfit, unitTax, batch } = calculatePricing(
      { ...job, quantity: 3 },
      DEFAULT_SETTINGS,
    );
    expect(batch.cost).toBeCloseTo(unitCost * 3);
    expect(batch.price).toBeCloseTo(unitPrice * 3);
    expect(batch.profit).toBeCloseTo(unitProfit * 3);
    expect(batch.tax).toBeCloseTo(unitTax * 3);
  });

  it("protege contra peso do rolo e vida útil zerados", () => {
    const settings = { ...DEFAULT_SETTINGS, spoolWeight: 0, printerLifespan: 0 };
    const { costs } = calculatePricing(job, settings);
    expect(costs.filament).toBeCloseTo(14.4); // cai para rolo de 1000 g
    expect(costs.machine).toBeCloseTo(3.9 * 4500); // cai para vida útil de 1 h
  });
});
