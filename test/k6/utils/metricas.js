import { Counter, Gauge, Rate, Trend } from 'k6/metrics';

// MÉTRICAS CUSTOMIZADAS

// Rate: só conta erro DA APLICAÇÃO (5xx, timeout ou conexão recusada).
// Um 4xx é erro de quem enviou a request e não entra no SLO.
export const errosAplicacao = new Rate('erros_aplicacao');

// Trend: tempo do fluxo de negócio completo, descontando o think time
export const duracaoJornadaCompra = new Trend('duracao_jornada_compra', true);

// Counter: volume de negócio gerado pelo teste
export const pedidosCriados = new Counter('pedidos_criados');
export const usuariosCadastrados = new Counter('usuarios_cadastrados');

// Rate: de cada jornada iniciada, quantas chegaram ao pedido pago
export const jornadasConcluidas = new Rate('jornadas_concluidas');

// Gauge: valor do último pedido fechado
export const valorUltimoPedido = new Gauge('valor_ultimo_pedido');
