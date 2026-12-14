// TESTE PRINCIPAL
// Clientes comprando (modelo fechado) ao mesmo tempo que visitantes navegam (modelo aberto).
//
// k6 run test/k6/tests/loja.test.js
// k6 run -e VUS=20 -e RPS=30 -e DURACAO=2m test/k6/tests/loja.test.js
import { montarCenarios } from '../config/cenarios.js';
import { CENARIO } from '../config/ambiente.js';
import { ENDPOINTS, SLO_TAXA_ERRO, thresholdsDoSlo } from '../config/slo.js';
import { jornadaCompra } from '../flows/jornadaCompra.js';
import { navegacaoCatalogo } from '../flows/navegacaoCatalogo.js';
import { limparLoja, prepararLoja } from '../utils/preparacao.js';

// Endpoints chamados por cada cenário, para criar os thresholds só do que será executado
const endpointsPorCenario = {
  fechado: [
    ENDPOINTS.REGISTRAR,
    ENDPOINTS.LOGIN,
    ENDPOINTS.AUTH_ME,
    ENDPOINTS.BUSCAR_PRODUTOS,
    ENDPOINTS.CONSULTAR_PRODUTO,
    ENDPOINTS.CONSULTAR_ESTOQUE,
    ENDPOINTS.ADICIONAR_ITEM,
    ENDPOINTS.ATUALIZAR_ITEM,
    ENDPOINTS.CONSULTAR_CARRINHO,
    ENDPOINTS.CONSULTAR_PERFIL,
    ENDPOINTS.CRIAR_PEDIDO,
    ENDPOINTS.ATUALIZAR_STATUS_PEDIDO,
    ENDPOINTS.CONSULTAR_PEDIDO,
    ENDPOINTS.LISTAR_PEDIDOS,
  ],
  aberto: [ENDPOINTS.LISTAR_CATEGORIAS, ENDPOINTS.LISTAR_PRODUTOS, ENDPOINTS.CONSULTAR_PRODUTO],
};

const thresholds = {
  http_req_failed: [`rate<=${SLO_TAXA_ERRO}`],
  checks: ['rate>=0.99'],
};

if (CENARIO !== 'aberto') {
  Object.assign(thresholds, thresholdsDoSlo(endpointsPorCenario.fechado));
  thresholds.jornadas_concluidas = ['rate>=0.99'];
  thresholds.duracao_jornada_compra = ['p(95)<3000'];
  thresholds.pedidos_criados = ['count>0'];
}
if (CENARIO !== 'fechado') {
  Object.assign(thresholds, thresholdsDoSlo(endpointsPorCenario.aberto));
  thresholds.dropped_iterations = ['count==0']; // o k6 conseguiu manter o throughput pedido
}

export const options = {
  scenarios: montarCenarios(),
  thresholds,
  setupTimeout: '60s',
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)'],
};

// Roda uma única vez, antes da carga
export function setup() {
  return prepararLoja(20);
}

export function comprar(loja) {
  jornadaCompra(loja.produtos);
}

export function navegar() {
  navegacaoCatalogo();
}

// Roda uma única vez, depois da carga
export function teardown(loja) {
  limparLoja(loja);
}
