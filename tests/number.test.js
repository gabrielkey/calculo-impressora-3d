import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  formatDecimal,
  formatHoursMinutes,
  formatInputNumber,
  formatPercent,
  parseHours,
  parseNumber,
} from "../src/utils/number.js";

describe("parseNumber", () => {
  it.each([
    ["120", 120],
    ["3,9", 3.9],
    ["3.9", 3.9],
    ["1.234,56", 1234.56],
    ["1.000", 1000],
    ["1.000.000", 1000000],
    ["R$ 45,90", 45.9],
    ["8%", 8],
    ["-2,5", -2.5],
  ])("converte %j em %d", (input, expected) => {
    expect(parseNumber(input)).toBe(expected);
  });

  it.each([null, undefined, "", "abc", "   "])("retorna 0 para %j", (input) => {
    expect(parseNumber(input)).toBe(0);
  });
});

describe("parseHours", () => {
  it.each([
    ["3h54", 3.9],
    ["3h 54min", 3.9],
    ["3:54", 3.9],
    ["3,9", 3.9],
    ["3.9 h", 3.9],
    ["12H05", 12 + 5 / 60],
  ])("converte %j em horas decimais", (input, expected) => {
    expect(parseHours(input)).toBeCloseTo(expected, 10);
  });

  it("retorna 0 quando vazio", () => {
    expect(parseHours("")).toBe(0);
  });
});

describe("formatação", () => {
  it("formatHoursMinutes arredonda minutos e vira a hora em 60", () => {
    expect(formatHoursMinutes(3.9)).toBe("3h54");
    expect(formatHoursMinutes(1.05)).toBe("1h03");
    expect(formatHoursMinutes(1.999)).toBe("2h00");
  });

  it("formatCurrency usa o padrão brasileiro", () => {
    expect(formatCurrency(1234.5)).toBe("R$ 1.234,50");
  });

  it("formatDecimal fixa as casas", () => {
    expect(formatDecimal(0.482, 2)).toBe("0,48");
  });

  it("formatPercent mostra casas decimais só quando existem", () => {
    expect(formatPercent(6)).toBe("6%");
    expect(formatPercent(4.5)).toBe("4,5%");
  });

  it("formatInputNumber não usa separador de milhar nem zeros sobrando", () => {
    expect(formatInputNumber(4500, 2)).toBe("4500");
    expect(formatInputNumber(1.03, 3)).toBe("1,03");
  });
});
