// VARREDURA DE SLO
// Aplica a mesma carga em cada endpoint da API, UM DE CADA VEZ, e compara com o SLO.
// O isolamento é proposital: a API roda em um único processo Node.js, então um endpoint pesado
// deixaria os outros lentos e apareceriam falsos culpados se todos rodassem juntos.
//
// k6 run test/k6/tests/varredura-slo.test.js
// k6 run -e SCAN_RPS=50 -e SCAN_ONLY="GET /products" test/k6/tests/varredura-slo.test.js
import exec from 'k6/execution';
import { SCAN_DURATION, SCAN_INTERVALO, SCAN_ONLY, SCAN_RPS, USER_PASSWORD } from '../config/ambiente.js';
import { ENDPOINTS, thresholdsDoSlo } from '../config/slo.js';
import * as auth from '../services/auth.js';
import * as carrinho from '../services/carrinho.js';
import * as catalogo from '../services/catalogo.js';
import * as pedidos from '../services/pedidos.js';
import * as usuario from '../services/usuario.js';
import { novaCategoria, novoProduto, novoUsuario, sortear } from '../utils/gerador.js';
import { campo } from '../utils/http.js';
import { buscas } from '../utils/massa.js';
import { limparLoja, prepararLoja, tentar } from '../utils/preparacao.js';
import { gerarRelatorioSlo } from '../utils/relatorio.js';

const TOTAL_CLIENTES = 100;

// O que executar em cada endpoint. "loja", "clientes" e "pedido" são criados no setup().
// As leituras vêm antes das escritas, porque criar produtos e pedidos aumenta o que as listagens
// precisam processar. Login e cadastro ficam por último por serem os mais pesados para a CPU.
const acoes = {
  [ENDPOINTS.STATUS]: () => catalogo.status(),

  [ENDPOINTS.LISTAR_CATEGORIAS]: () => catalogo.listarCategorias(),
  [ENDPOINTS.CONSULTAR_CATEGORIA]: ({ loja }) => catalogo.consultarCategoria(loja.categoriaId),
  [ENDPOINTS.LISTAR_PRODUTOS]: () => {
    const busca = sortear(buscas);
    catalogo.listarProdutos({ category: busca.categoria, minPrice: busca.precoMinimo, page: 1, limit: 10 });
  },
  [ENDPOINTS.BUSCAR_PRODUTOS]: () => {
    const busca = sortear(buscas);
    catalogo.buscarProdutos({ q: busca.termo, category: busca.categoria, page: 1, limit: 10 });
  },
  [ENDPOINTS.CONSULTAR_PRODUTO]: ({ loja }) => catalogo.consultarProduto(sortear(loja.produtos)),
  [ENDPOINTS.CONSULTAR_ESTOQUE]: ({ loja }) => catalogo.consultarEstoque(sortear(loja.produtos)),

  [ENDPOINTS.AUTH_ME]: ({ cliente }) => auth.usuarioAutenticado(cliente.token),
  [ENDPOINTS.CONSULTAR_PERFIL]: ({ cliente }) => usuario.consultarPerfil(cliente.token),
  [ENDPOINTS.CONSULTAR_CARRINHO]: ({ cliente }) => carrinho.consultarCarrinho(cliente.token),
  [ENDPOINTS.LISTAR_PEDIDOS]: ({ cliente }) => pedidos.listarPedidos(cliente.token),
  [ENDPOINTS.CONSULTAR_PEDIDO]: ({ pedido }) => pedidos.consultarPedido(pedido.token, pedido.id),

  [ENDPOINTS.ATUALIZAR_PERFIL]: ({ cliente }) => usuario.atualizarPerfil(cliente.token, { name: 'Cliente Atualizado' }),
  [ENDPOINTS.ATUALIZAR_STATUS_PEDIDO]: ({ pedido }) =>
    pedidos.atualizarStatusPedido(pedido.token, pedido.id, 'PAID'),
  [ENDPOINTS.ATUALIZAR_PRODUTO]: ({ loja }) =>
    catalogo.atualizarProduto(loja.tokenAdmin, sortear(loja.produtos), { price: 99.9 }),
  [ENDPOINTS.CRIAR_CATEGORIA]: ({ loja }) => catalogo.criarCategoria(loja.tokenAdmin, novaCategoria()),
  [ENDPOINTS.CRIAR_PRODUTO]: ({ loja }) => catalogo.criarProduto(loja.tokenAdmin, novoProduto(loja.categoriaId)),
  [ENDPOINTS.REMOVER_PRODUTO]: ({ loja }) => {
    const id = campo(catalogo.criarProduto(loja.tokenAdmin, novoProduto(loja.categoriaId)), 'id');
    if (id) catalogo.removerProduto(loja.tokenAdmin, id);
  },

  [ENDPOINTS.ADICIONAR_ITEM]: ({ cliente, produto }) => carrinho.adicionarItem(cliente.token, produto, 1),
  [ENDPOINTS.ATUALIZAR_ITEM]: ({ cliente, produto }) => {
    const adicionado = carrinho.adicionarItem(cliente.token, produto, 1).status === 201;
    if (adicionado) carrinho.atualizarItem(cliente.token, produto, 2);
  },
  [ENDPOINTS.REMOVER_ITEM]: ({ cliente, produto }) => {
    const adicionado = carrinho.adicionarItem(cliente.token, produto, 1).status === 201;
    if (adicionado) carrinho.removerItem(cliente.token, produto);
  },
  [ENDPOINTS.ESVAZIAR_CARRINHO]: ({ cliente }) => carrinho.esvaziarCarrinho(cliente.token),
  [ENDPOINTS.CRIAR_PEDIDO]: ({ cliente, produto }) => {
    const adicionado = carrinho.adicionarItem(cliente.token, produto, 1).status === 201;
    if (adicionado) pedidos.criarPedido(cliente.token);
  },

  [ENDPOINTS.LOGIN]: ({ cliente }) => auth.login(cliente.email, USER_PASSWORD),
  [ENDPOINTS.REGISTRAR]: () => auth.registrar(novoUsuario()),
};

const selecionados = Object.keys(acoes).filter((endpoint) => !SCAN_ONLY || endpoint === SCAN_ONLY);
if (selecionados.length === 0) throw new Error(`SCAN_ONLY="${SCAN_ONLY}" não corresponde a nenhum endpoint`);

const nomeDoCenario = (endpoint) => endpoint.replace(/[^A-Za-z]+/g, '_');

// Só entram na conta as requests feitas no cenário do próprio endpoint. Sem isso, as requests de
// preparação (o login no setup, por exemplo), feitas sem carga, melhorariam a média artificialmente.
const filtro = (endpoint) => `{name:${endpoint},scenario:${nomeDoCenario(endpoint)}}`;

// Um cenário de modelo aberto por endpoint, em sequência
const scenarios = {};
selecionados.forEach((endpoint, i) => {
  scenarios[nomeDoCenario(endpoint)] = {
    executor: 'constant-arrival-rate',
    rate: SCAN_RPS,
    timeUnit: '1s',
    duration: `${SCAN_DURATION}s`,
    startTime: `${i * (SCAN_DURATION + SCAN_INTERVALO)}s`,
    gracefulStop: `${SCAN_INTERVALO}s`,
    preAllocatedVUs: 100,
    maxVUs: 300, // folga para manter o ritmo mesmo quando as respostas demoram
    env: { ENDPOINT: endpoint },
  };
});

export const options = {
  scenarios,
  setupTimeout: '180s',
  summaryTrendStats: ['avg', 'min', 'med', 'p(95)', 'p(99)', 'max', 'count'],
  thresholds: thresholdsDoSlo(selecionados, filtro),
};

export function setup() {
  const loja = prepararLoja(20);

  // Cada VU usa um cliente, para que um não altere o carrinho do outro
  const clientes = [];
  for (let i = 0; i < TOTAL_CLIENTES; i++) {
    const novo = novoUsuario();
    tentar('registrar o cliente', () => campo(auth.registrar(novo), 'user.id'));
    const token = tentar('autenticar o cliente', () => auth.obterToken(novo.email, novo.password));
    clientes.push({ email: novo.email, token });
  }

  // Um único pedido, consultado por todos os VUs com o token do dono
  const token = clientes[0].token;
  const id = tentar('criar o pedido', () => {
    carrinho.adicionarItem(token, loja.produtos[0], 1);
    return campo(pedidos.criarPedido(token), 'id');
  });

  return { loja, clientes, pedido: { id, token } };
}

export default function ({ loja, clientes, pedido }) {
  const cliente = clientes[(exec.vu.idInTest - 1) % clientes.length];
  const produto = sortear(loja.produtos);

  acoes[__ENV.ENDPOINT]({ loja, cliente, pedido, produto });
}

export function teardown({ loja }) {
  limparLoja(loja);
}

export function handleSummary(data) {
  return gerarRelatorioSlo(data, selecionados, filtro);
}
