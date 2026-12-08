import { DEFAULT_SETTINGS, STORAGE_KEY } from "../config/constants.js";

/**
 * Lê os valores fixos salvos no navegador, completando o que faltar com os padrões.
 * @returns {typeof DEFAULT_SETTINGS}
 */
export function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return { ...DEFAULT_SETTINGS, ...saved };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

/**
 * @param {typeof DEFAULT_SETTINGS} settings
 */
export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Armazenamento indisponível (aba anônima, cota cheia): segue sem salvar.
  }
}
