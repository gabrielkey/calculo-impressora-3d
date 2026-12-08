import { parseHours, parseNumber } from "../utils/number.js";
import { byId } from "./dom.js";

const DEFAULT_QUANTITY = "1";
const DEFAULT_OTHER_COSTS = "0";

/**
 * Campos da impressão atual: nome, peso, tempo, quantidade e outros custos.
 */
export function createJobForm() {
  const fields = {
    name: byId("partName"),
    weight: byId("partWeight"),
    time: byId("printTime"),
    quantity: byId("quantity"),
    otherCosts: byId("otherCosts"),
  };

  return {
    /** @returns {{name: string, weightGrams: number, hours: number, quantity: number, otherCosts: number}} */
    read() {
      return {
        name: fields.name.value.trim(),
        weightGrams: parseNumber(fields.weight.value),
        hours: parseHours(fields.time.value),
        quantity: Math.max(1, Math.round(parseNumber(fields.quantity.value) || 1)),
        otherCosts: parseNumber(fields.otherCosts.value),
      };
    },

    /** @param {string} text */
    setWeight(text) {
      fields.weight.value = text;
    },

    /** @param {string} text */
    setTime(text) {
      fields.time.value = text;
    },

    reset() {
      fields.name.value = "";
      fields.weight.value = "";
      fields.time.value = "";
      fields.quantity.value = DEFAULT_QUANTITY;
      fields.otherCosts.value = DEFAULT_OTHER_COSTS;
    },

    focusName() {
      fields.name.focus();
    },
  };
}
