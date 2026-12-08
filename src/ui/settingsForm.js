import { DEFAULT_SETTING_DECIMALS, SETTING_DECIMALS } from "../config/constants.js";
import { formatInputNumber, parseNumber } from "../utils/number.js";

/**
 * Campos de "Meus valores fixos". Cada input tem `data-setting` com o nome da configuração.
 *
 * @param {HTMLElement} container
 * @param {object} options
 * @param {() => void} options.onChange  Chamado quando o usuário termina de editar um campo.
 */
export function createSettingsForm(container, { onChange }) {
  /** @type {HTMLInputElement[]} */
  const inputs = [...container.querySelectorAll("input[data-setting]")];

  for (const input of inputs) {
    input.addEventListener("change", onChange);
  }

  return {
    /** @param {Record<string, number>} settings */
    fill(settings) {
      for (const input of inputs) {
        const key = input.dataset.setting;
        const decimals = SETTING_DECIMALS[key] ?? DEFAULT_SETTING_DECIMALS;
        input.value = formatInputNumber(settings[key], decimals);
      }
    },

    /** @returns {Record<string, number>} */
    read() {
      return Object.fromEntries(inputs.map((input) => [input.dataset.setting, parseNumber(input.value)]));
    },
  };
}
