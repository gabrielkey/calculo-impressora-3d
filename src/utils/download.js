/** Tempo para o navegador começar o download antes de liberar a memória do arquivo. */
const REVOKE_DELAY_MS = 1000;

/**
 * Baixa um objeto como arquivo .json formatado.
 * @param {unknown} data
 * @param {string} fileName
 */
export function downloadJson(data, fileName) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
