import { COST_ITEMS } from "../config/constants.js";
import { formatLongDate } from "../utils/date.js";
import { formatCurrency, formatDecimal, formatHoursMinutes, formatPercent } from "../utils/number.js";
import { byId, createElement } from "./dom.js";

const DEFAULT_SHEET_TITLE = "Orçamento de impressão 3D";

/* Classes das células da tabela de composição do preço. */
const ITEM_CELL = "border-b border-dotted border-line py-2";
const TOTAL_CELL = "border-t border-ink pt-2.5 pb-2 font-bold";
const BATCH_CELL = "py-2 text-ink-muted";
const VALUE_CELL = "text-right whitespace-nowrap";

/**
 * Orçamento calculado: tudo o que a tela, o PDF e o JSON precisam.
 * @typedef {object} Quote
 * @property {{name: string, weightGrams: number, hours: number, quantity: number, otherCosts: number}} job
 * @property {import("../core/pricing.js").Settings} settings
 * @property {import("../core/pricing.js").Depreciation} depreciation
 * @property {number} markup
 * @property {import("../core/pricing.js").Pricing} pricing
 * @property {Date} createdAt
 */

/**
 * Seção de resultado: preço final, barra de composição, tabela e cabeçalho do PDF.
 */
export function createResultView() {
  const el = {
    section: byId("result"),
    sheetTitle: byId("sheetTitle"),
    sheetMeta: byId("sheetMeta"),
    unitPrice: byId("unitPrice"),
    profitLine: byId("profitLine"),
    taxLine: byId("taxLine"),
    batchLine: byId("batchLine"),
    costStack: byId("costStack"),
    costTable: byId("costTable"),
    breakEvenNote: byId("breakEvenNote"),
  };

  /** @param {Quote} quote */
  function render(quote) {
    const { job, settings, markup, pricing } = quote;
    const notes = describeCosts(quote);
    const hasTax = settings.taxRate !== 0;
    const items = COST_ITEMS.filter((item) => !(item.hideWhenZero && pricing.costs[item.key] === 0));

    el.costStack.replaceChildren(...items.map((item) => stackSegment(item, pricing)));
    el.costTable.replaceChildren(costTableBody(items, pricing, notes, job.quantity));

    el.unitPrice.textContent = formatCurrency(pricing.unitPrice);
    el.profitLine.textContent =
      `lucro de ${formatCurrency(pricing.unitProfit)} por peça · markup de ${formatDecimal(markup, 0)}%`;
    el.taxLine.textContent = hasTax
      ? `imposto de ${formatCurrency(pricing.unitTax)} por peça · ${formatPercent(settings.taxRate)} da venda`
      : "";
    el.batchLine.textContent =
      job.quantity > 1
        ? `${job.quantity} peças fecham em ${formatCurrency(pricing.batch.price)}, ` +
          `com lucro de ${formatCurrency(pricing.batch.profit)}` +
          (hasTax ? ` e imposto de ${formatCurrency(pricing.batch.tax)}` : "")
        : "";
    el.breakEvenNote.textContent = `Abaixo de ${formatCurrency(pricing.breakEvenPrice)} você trabalha de graça.`;

    el.sheetTitle.textContent = job.name || DEFAULT_SHEET_TITLE;
    el.sheetMeta.textContent = `${formatLongDate(quote.createdAt)} ·${job.quantity} ${job.quantity > 1 ? "peças" : "peça"}`;
  }

  return {
    render,

    show() {
      el.section.toggleAttribute("data-visible", true);
    },

    hide() {
      el.section.toggleAttribute("data-visible", false);
    },

    scrollIntoView() {
      el.section.scrollIntoView({ behavior: "smooth", block: "start" });
    },
  };
}

/**
 * Texto de apoio que aparece ao lado de cada item da tabela.
 * @param {Quote} quote
 * @returns {Record<string, string>}
 */
function describeCosts({ job, settings, depreciation, pricing }) {
  const machineNote =
    depreciation.manualValue !== null
      ? "valor fixado"
      : `${formatDecimal(job.hours, 2)} h` +
        (depreciation.percent < 100 ? ` · ${formatDecimal(depreciation.percent, 0)}%` : "");

  return {
    filament: `${formatDecimal(job.weightGrams, 0)} g`,
    energy: `${formatDecimal(pricing.energyKwh, 2)} kWh · ${formatHoursMinutes(job.hours)}`,
    machine: machineNote,
    failure: `${formatDecimal(settings.failureRate, 0)}%`,
    packaging: "",
    other: "",
  };
}

/** Fatia da barra empilhada, com largura proporcional ao peso do item no custo. */
function stackSegment(item, pricing) {
  const share = pricing.unitCost > 0 ? (pricing.costs[item.key] / pricing.unitCost) * 100 : 0;
  const segment = createElement("span", `block h-full ${item.colorClass}`);
  segment.style.width = `${share.toFixed(2)}%`;
  return segment;
}

function costTableBody(items, pricing, notes, quantity) {
  const rows = items.map((item) => {
    const swatch = createElement("span", `mr-2 inline-block size-2.25 rounded-swatch align-baseline ${item.colorClass}`);
    const label = [swatch, item.label];
    if (notes[item.key]) label.push(" ", createElement("span", "text-ink-muted", notes[item.key]));
    return tableRow(ITEM_CELL, label, pricing.costs[item.key]);
  });

  rows.push(tableRow(TOTAL_CELL, ["Custo de uma peça"], pricing.unitCost));
  if (quantity > 1) {
    rows.push(tableRow(BATCH_CELL, [`Custo das ${quantity} peças`], pricing.batch.cost));
  }

  return createElement("tbody", "", ...rows);
}

function tableRow(cellClass, labelContent, value) {
  return createElement(
    "tr",
    "",
    createElement("td", cellClass, ...labelContent),
    createElement("td", `${cellClass} ${VALUE_CELL}`, formatCurrency(value)),
  );
}
