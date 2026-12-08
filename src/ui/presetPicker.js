import { CUSTOM_OPTION } from "../config/constants.js";

/**
 * @typedef {object} PickerState
 * @property {string} option      `data-value` do chip selecionado.
 * @property {boolean} isCustom   Se o chip selecionado é o de valor livre.
 * @property {string} customText  Texto digitado no campo de valor livre.
 */

/**
 * Grupo de chips de seleção única com um chip extra que abre um campo de valor livre.
 * O chip selecionado fica com aria-pressed="true" (o CSS pinta a partir disso).
 *
 * @param {object} options
 * @param {HTMLElement} options.group        Contêiner dos chips (cada um com data-value).
 * @param {HTMLElement} options.customBox    Caixa que mostra/esconde o campo livre.
 * @param {HTMLInputElement} options.customInput
 * @param {(state: PickerState) => void} options.onChange  Chamado quando o usuário muda algo.
 */
export function createPresetPicker({ group, customBox, customInput, onChange }) {
  const chips = [...group.querySelectorAll("button[data-value]")];
  let selected = chips.find((chip) => chip.getAttribute("aria-pressed") === "true")?.dataset.value;

  const getState = () => ({
    option: selected,
    isCustom: selected === CUSTOM_OPTION,
    customText: customInput.value,
  });

  /** Marca o chip e mostra/esconde o campo livre, sem avisar `onChange`. */
  function select(value) {
    selected = value;
    for (const chip of chips) {
      chip.setAttribute("aria-pressed", String(chip.dataset.value === value));
    }
    customBox.hidden = value !== CUSTOM_OPTION;
  }

  for (const chip of chips) {
    chip.addEventListener("click", () => {
      select(chip.dataset.value);
      if (selected === CUSTOM_OPTION) customInput.focus();
      onChange(getState());
    });
  }

  customInput.addEventListener("input", () => onChange(getState()));

  return {
    select,

    /**
     * Seleciona o chip de valor livre já preenchido.
     * @param {string} text
     */
    selectCustom(text) {
      customInput.value = text;
      select(CUSTOM_OPTION);
    },
  };
}
