import { ENDPOINTS } from '../config/slo.js';
import { enviar } from '../utils/http.js';

export function consultarCarrinho(token) {
  return enviar('GET', ENDPOINTS.CONSULTAR_CARRINHO, '/cart', { token });
}

export function esvaziarCarrinho(token) {
  return enviar('DELETE', ENDPOINTS.ESVAZIAR_CARRINHO, '/cart', { token, esperado: 204 });
}

export function adicionarItem(token, productId, quantity) {
  return enviar('POST', ENDPOINTS.ADICIONAR_ITEM, '/cart/items', {
    token,
    corpo: { productId, quantity },
    esperado: 201,
  });
}

export function atualizarItem(token, productId, quantity) {
  return enviar('PATCH', ENDPOINTS.ATUALIZAR_ITEM, `/cart/items/${productId}`, { token, corpo: { quantity } });
}

export function removerItem(token, productId) {
  return enviar('DELETE', ENDPOINTS.REMOVER_ITEM, `/cart/items/${productId}`, { token, esperado: 204 });
}
