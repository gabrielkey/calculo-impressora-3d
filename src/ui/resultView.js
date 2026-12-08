import { COST_ITEMS } from "../config/constants.js";
import {
  formatCurrency,
  formatDecimal,
  formatHoursMinutes,
  formatLongDate,
} from "../utils/number.js";
import { byId, createElement } from "./dom.js";

const DEFAULT_SHEET_TITLE = "Orçamento de impressão 3D";

/* Classes das células da tabela de composição do preço. */
const ITEM_CELL = "border-b border-dotted border-line py-2";
const TOTAL_CELL = "border-t border-ink pt-2.5 pb-2 font-bold";
const BATCH_CELL = "py-2 text-ink-muted";
const VALUE_CELL = "text-right whitespace-nowrap";

/**
 * @typedef {object} Quote
 * @property {{name: string, weightGrams: number, hours: number, quantity: number}} job
 * @property {import("../core/pricing.js").Settings} settings
 * @property {import("../core/pricing.js").Depreciation} depreciation
 * @property {number} markup
 * @property {import("../core/pricing.js").Pricing} pricing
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
    batchLine: byId("batchLine"),
    costStack: byId("costStack"),
    costTable: byId("costTable"),
    breakEvenNote: byId("breakEvenNote"),
  };

  /** @param {Quote} quote */
  function render(quote) {
    const { job, markup, pricing } = quote;
    const notes = describeCosts(quote);

    el.costStack.replaceChildren(...COST_ITEMS.map((item) => stackSegment(item, pricing)));
    el.costTable.replaceChildren(costTableBody(pricing, notes, job.quantity));

    el.unitPrice.textContent = formatCurrency(pricing.unitPrice);
    el.profitLine.textContent =
      `lucro de ${formatCurrency(pricing.unitProfit)} por peça · markup de ${formatDecimal(markup, 0)}%`;
    el.batchLine.textContent =
      job.quantity > 1
        ? `${job.quantity} peças fecham em ${formatCurrency(pricing.batch.price)}, ` +
          `com lucro de ${formatCurrency(pricing.batch.profit)}`
        : "";
    el.breakEvenNote.textContent = `Abaixo de ${formatCurrency(pricing.unitCost)} você trabalha de graça.`;

    el.sheetTitle.textContent = job.name || DEFAULT_SHEET_TITLE;
    el.sheetMeta.textContent = `${formatLongDate(new Date())} · ${job.quantity} ${job.quantity > 1 ? "peças" : "peça"}`;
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
  };
}

/** Fatia da barra empilhada, com largura proporcional ao peso do item no custo. */
function stackSegment(item, pricing) {
  const share = pricing.unitCost > 0 ? (pricing.costs[item.key] / pricing.unitCost) * 100 : 0;
  const segment = createElement("span", `block h-full ${item.colorClass}`);
  segment.style.width = `${share.toFixed(2)}%`;
  return segment;
}

function costTableBody(pricing, notes, quantity) {
  const rows = COST_ITEMS.map((item) => {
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
