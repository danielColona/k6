import { ENDPOINTS } from '../config/slo.js';
import { enviar } from '../utils/http.js';

export function criarPedido(token) {
  return enviar('POST', ENDPOINTS.CRIAR_PEDIDO, '/orders', { token, esperado: 201 });
}

export function listarPedidos(token) {
  return enviar('GET', ENDPOINTS.LISTAR_PEDIDOS, '/orders', { token });
}

export function consultarPedido(token, id) {
  return enviar('GET', ENDPOINTS.CONSULTAR_PEDIDO, `/orders/${id}`, { token });
}

export function atualizarStatusPedido(token, id, status) {
  return enviar('PATCH', ENDPOINTS.ATUALIZAR_STATUS_PEDIDO, `/orders/${id}/status`, { token, corpo: { status } });
}
