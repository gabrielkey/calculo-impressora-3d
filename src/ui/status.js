/**
 * Controla uma linha de status (elemento com a classe .status).
 * @param {HTMLElement} element
 */
export function createStatus(element) {
  let clearTimer;

  function show(message, tone) {
    clearTimeout(clearTimer);
    element.dataset.tone = tone;
    element.textContent = message;
  }

  return {
    /** @param {string} message */
    info: (message) => show(message, "info"),

    /** @param {string} message */
    error: (message) => show(message, "error"),

    clear: () => show("", "info"),

    /**
     * Mostra a mensagem e apaga sozinha depois de `durationMs`.
     * @param {string} message
     * @param {number} durationMs
     */
    flash(message, durationMs) {
      show(message, "info");
      clearTimer = setTimeout(() => {
        element.textContent = "";
      }, durationMs);
    },
  };
}
