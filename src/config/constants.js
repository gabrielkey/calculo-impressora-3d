/** Chave do localStorage onde os valores fixos ficam guardados. */
export const STORAGE_KEY = "custo3d:settings";

/** Valores fixos padrão, usados até você salvar os seus. */
export const DEFAULT_SETTINGS = Object.freeze({
  spoolPrice: 120, // R$ por rolo
  spoolWeight: 1000, // gramas por rolo
  energyRate: 1.03, // R$ por kWh
  printerPower: 120, // watts médios durante a impressão
  printerPrice: 4500, // R$
  printerLifespan: 5000, // horas de vida útil da impressora
  packagingCost: 3, // R$ por peça
  failureRate: 8, // % somado ao custo para cobrir falhas e retrabalho
  taxRate: 6, // % de imposto sobre o preço de venda
  markup: 100, // % sobre o custo
});

/** Casas decimais exibidas em cada campo fixo; os que não aparecem aqui usam o padrão. */
export const SETTING_DECIMALS = Object.freeze({ energyRate: 3 });
export const DEFAULT_SETTING_DECIMALS = 2;

/** Valor do chip que abre o campo de valor livre (depreciação em R$ e margem "outro"). */
export const CUSTOM_OPTION = "custom";

/** Margens que têm chip próprio; qualquer outro valor vai para o campo "outro". */
export const MARKUP_PRESETS = Object.freeze([50, 75, 100, 150]);

/**
 * Componentes do custo, na ordem da barra e da tabela.
 * `colorClass` usa as cores definidas em styles/main.css (@theme).
 * `hideWhenZero` esconde o item da barra e da tabela quando o valor é 0.
 */
export const COST_ITEMS = Object.freeze([
  { key: "filament", label: "Filamento", colorClass: "bg-accent" },
  { key: "energy", label: "Energia", colorClass: "bg-teal" },
  { key: "machine", label: "Máquina", colorClass: "bg-graphite" },
  { key: "failure", label: "Falha e retrabalho", colorClass: "bg-sand" },
  { key: "packaging", label: "Embalagem", colorClass: "bg-steel" },
  { key: "other", label: "Outros custos", colorClass: "bg-plum", hideWhenZero: true },
]);
