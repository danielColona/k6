// SLO da API: vale para TODOS os endpoints.
export const SLO_LATENCIA_MEDIA_MS = 400;
export const SLO_TAXA_ERRO = 0.01;

// Nome de cada endpoint, igual à tag "name" enviada nas requests.
export const ENDPOINTS = {
  STATUS: 'GET /status',

  REGISTRAR: 'POST /auth/register',
  LOGIN: 'POST /auth/login',
  AUTH_ME: 'GET /auth/me',

  LISTAR_CATEGORIAS: 'GET /categories',
  CRIAR_CATEGORIA: 'POST /categories',
  CONSULTAR_CATEGORIA: 'GET /categories/:id',

  LISTAR_PRODUTOS: 'GET /products',
  CRIAR_PRODUTO: 'POST /products',
  CONSULTAR_PRODUTO: 'GET /products/:id',
  ATUALIZAR_PRODUTO: 'PATCH /products/:id',
  REMOVER_PRODUTO: 'DELETE /products/:id',
  CONSULTAR_ESTOQUE: 'GET /products/:id/stock',
  BUSCAR_PRODUTOS: 'GET /search/products',

  CONSULTAR_CARRINHO: 'GET /cart',
  ESVAZIAR_CARRINHO: 'DELETE /cart',
  ADICIONAR_ITEM: 'POST /cart/items',
  ATUALIZAR_ITEM: 'PATCH /cart/items/:productId',
  REMOVER_ITEM: 'DELETE /cart/items/:productId',

  LISTAR_PEDIDOS: 'GET /orders',
  CRIAR_PEDIDO: 'POST /orders',
  CONSULTAR_PEDIDO: 'GET /orders/:id',
  ATUALIZAR_STATUS_PEDIDO: 'PATCH /orders/:id/status',

  CONSULTAR_PERFIL: 'GET /users/me',
  ATUALIZAR_PERFIL: 'PATCH /users/me',
};

// Tags que selecionam, dentro de uma métrica, só as requests do endpoint
const porEndpoint = (endpoint) => `{name:${endpoint}}`;

// Gera os thresholds do SLO, um par (latência média + taxa de erro) por endpoint.
export function thresholdsDoSlo(endpoints, filtro = porEndpoint) {
  const thresholds = {};

  for (const endpoint of endpoints) {
    thresholds[`http_req_duration${filtro(endpoint)}`] = [`avg<=${SLO_LATENCIA_MEDIA_MS}`];
    thresholds[`erros_aplicacao${filtro(endpoint)}`] = [`rate<=${SLO_TAXA_ERRO}`];
  }
  return thresholds;
}
