import { ENDPOINTS } from '../config/slo.js';
import { enviar, queryString } from '../utils/http.js';

export function status() {
  return enviar('GET', ENDPOINTS.STATUS, '/status');
}

export function listarCategorias() {
  return enviar('GET', ENDPOINTS.LISTAR_CATEGORIAS, '/categories');
}

export function consultarCategoria(id) {
  return enviar('GET', ENDPOINTS.CONSULTAR_CATEGORIA, `/categories/${id}`);
}

export function criarCategoria(token, categoria) {
  return enviar('POST', ENDPOINTS.CRIAR_CATEGORIA, '/categories', { token, corpo: categoria, esperado: 201 });
}

export function listarProdutos(filtros) {
  return enviar('GET', ENDPOINTS.LISTAR_PRODUTOS, `/products?${queryString(filtros)}`);
}

export function buscarProdutos(filtros) {
  return enviar('GET', ENDPOINTS.BUSCAR_PRODUTOS, `/search/products?${queryString(filtros)}`);
}

export function consultarProduto(id) {
  return enviar('GET', ENDPOINTS.CONSULTAR_PRODUTO, `/products/${id}`);
}

export function consultarEstoque(id) {
  return enviar('GET', ENDPOINTS.CONSULTAR_ESTOQUE, `/products/${id}/stock`);
}

export function criarProduto(token, produto) {
  return enviar('POST', ENDPOINTS.CRIAR_PRODUTO, '/products', { token, corpo: produto, esperado: 201 });
}

export function atualizarProduto(token, id, alteracoes) {
  return enviar('PATCH', ENDPOINTS.ATUALIZAR_PRODUTO, `/products/${id}`, { token, corpo: alteracoes });
}

export function removerProduto(token, id) {
  return enviar('DELETE', ENDPOINTS.REMOVER_PRODUTO, `/products/${id}`, { token, esperado: 204 });
}
