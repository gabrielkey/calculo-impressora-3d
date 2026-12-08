const LOCALE = "pt-BR";

/**
 * Converte o texto digitado em número, aceitando formato brasileiro e internacional.
 * Ignora símbolos como "R$", "%" e "g". Retorna 0 se não houver número válido.
 *
 * @example parseNumber("1.234,5") // 1234.5
 * @example parseNumber("1.000")   // 1000 (ponto como separador de milhar)
 * @example parseNumber("3.9")     // 3.9
 * @param {unknown} value
 * @returns {number}
 */
export function parseNumber(value) {
  if (value === null || value === undefined) return 0;

  let text = String(value)
    .trim()
    .replace(/[^\d,.-]/g, "");
  if (!text) return 0;

  if (text.includes(",")) {
    text = text.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(text)) {
    text = text.replace(/\./g, "");
  }

  const number = Number.parseFloat(text);
  return Number.isFinite(number) ? number : 0;
}

/**
 * Converte um tempo de impressão em horas decimais.
 *
 * @example parseHours("3h54")     // 3.9
 * @example parseHours("3h 54min") // 3.9
 * @example parseHours("3:54")     // 3.9
 * @example parseHours("3,9")      // 3.9
 * @param {unknown} value
 * @returns {number}
 */
export function parseHours(value) {
  const text = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s/g, "");

  const match = text.match(/^(\d+)[h:](\d{1,2})/);
  if (match) {
    const [, hours, minutes] = match;
    return Number.parseInt(hours, 10) + Number.parseInt(minutes, 10) / 60;
  }
  return parseNumber(text);
}

/**
 * @example formatHoursMinutes(3.9) // "3h54"
 * @param {number} hours
 * @returns {string}
 */
export function formatHoursMinutes(hours) {
  let wholeHours = Math.floor(hours);
  let minutes = Math.round((hours - wholeHours) * 60);
  if (minutes === 60) {
    wholeHours += 1;
    minutes = 0;
  }
  return `${wholeHours}h${String(minutes).padStart(2, "0")}`;
}

/**
 * Número com quantidade fixa de casas decimais no formato brasileiro.
 * @example formatDecimal(1234.5, 2) // "1.234,50"
 * @param {number} value
 * @param {number} digits
 * @returns {string}
 */
export function formatDecimal(value, digits) {
  return value.toLocaleString(LOCALE, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/**
 * @example formatCurrency(45.7) // "R$ 45,70"
 * @param {number} value
 * @returns {string}
 */
export function formatCurrency(value) {
  return `R$ ${formatDecimal(value, 2)}`;
}

/**
 * Percentual com até 2 casas, sem zeros sobrando.
 * @example formatPercent(6)   // "6%"
 * @example formatPercent(4.5) // "4,5%"
 * @param {number} value
 * @returns {string}
 */
export function formatPercent(value) {
  return `${value.toLocaleString(LOCALE, { maximumFractionDigits: 2 })}%`;
}

/**
 * Valor para preencher um campo: sem separador de milhar e sem zeros sobrando.
 * @example formatInputNumber(1.03, 3) // "1,03"
 * @param {number} value
 * @param {number} maxDecimals
 * @returns {string}
 */
export function formatInputNumber(value, maxDecimals) {
  return value.toLocaleString(LOCALE, {
    useGrouping: false,
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  });
}
