import { parseHours, parseNumber } from "../utils/number.js";
import { byId } from "./dom.js";

/**
 * Campos da impressão atual: nome, peso, tempo e quantidade.
 */
export function createJobForm() {
  const fields = {
    name: byId("partName"),
    weight: byId("partWeight"),
    time: byId("printTime"),
    quantity: byId("quantity"),
  };

  return {
    /** @returns {{name: string, weightGrams: number, hours: number, quantity: number}} */
    read() {
      return {
        name: fields.name.value.trim(),
        weightGrams: parseNumber(fields.weight.value),
        hours: parseHours(fields.time.value),
        quantity: Math.max(1, Math.round(parseNumber(fields.quantity.value) || 1)),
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
      fields.quantity.value = "1";
    },

    focusName() {
      fields.name.focus();
    },
  };
}
