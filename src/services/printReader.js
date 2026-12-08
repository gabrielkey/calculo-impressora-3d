/**
 * Lê o tempo e o peso de um print do Maker World / Bambu Studio usando a API da Anthropic.
 *
 * ATENÇÃO: igual ao site original, a requisição não envia chave de API. Ela só funciona
 * em ambientes que autenticam a chamada por conta própria (como os artifacts do Claude).
 * Em outro lugar a API recusa, e a tela mostra a mensagem de erro pedindo para digitar à mão.
 */

const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-6";
const MAX_TOKENS = 1000;

const INSTRUCTIONS = [
  "Esta imagem é um print de um modelo no Maker World ou no Bambu Studio.",
  "Encontre o tempo de impressão e o peso de filamento. O tempo aparece como 3.9 h ou 3h 54min.",
  "O peso aparece em gramas, por exemplo 120 g ou PLA | 120 g.",
  'Responda somente com um objeto JSON, sem markdown, sem explicação, no formato {"horas": number, "gramas": number}.',
  "Use null no campo que não aparecer na imagem.",
].join(" ");

/**
 * @param {string} base64     Imagem em base64.
 * @param {string} mediaType  Ex.: "image/png".
 * @returns {Promise<{hours: number | null, grams: number | null}>}
 */
export async function extractPrintData(base64, mediaType) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: mediaType, data: base64 } },
            { type: "text", text: INSTRUCTIONS },
          ],
        },
      ],
    }),
  });

  if (!response.ok) throw new Error(`resposta ${response.status}`);

  const data = await response.json();
  const answer = JSON.parse(extractText(data));
  return {
    hours: toNumberOrNull(answer.horas),
    grams: toNumberOrNull(answer.gramas),
  };
}

/** Junta os blocos de texto da resposta e remove cercas de markdown. */
function extractText(data) {
  return (data.content ?? [])
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .replace(/```json|```/g, "")
    .trim();
}

function toNumberOrNull(value) {
  return value === null || value === undefined ? null : Number(value);
}
