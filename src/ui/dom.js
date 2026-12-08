/**
 * Busca um elemento pelo id e falha cedo, com mensagem clara, se ele não existir no HTML.
 * @template {HTMLElement} T
 * @param {string} id
 * @returns {T}
 */
export function byId(id) {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Elemento #${id} não encontrado no HTML.`);
  return /** @type {T} */ (element);
}

/**
 * Cria um elemento com classes e filhos (texto ou outros elementos).
 * @param {string} tag
 * @param {string} [className]
 * @param {...(Node | string)} children
 * @returns {HTMLElement}
 */
export function createElement(tag, className = "", ...children) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}
