import { check, group } from 'k6';
import * as auth from '../services/auth.js';
import * as carrinho from '../services/carrinho.js';
import * as catalogo from '../services/catalogo.js';
import * as pedidos from '../services/pedidos.js';
import * as usuario from '../services/usuario.js';
import { novoUsuario, sortear } from '../utils/gerador.js';
import { campo } from '../utils/http.js';
import { buscas, clientes } from '../utils/massa.js';
import {
  duracaoJornadaCompra,
  jornadasConcluidas,
  pedidosCriados,
  usuariosCadastrados,
  valorUltimoPedido,
} from '../utils/metricas.js';
import { pensar } from '../utils/pausa.js';

// Jornada completa de um cliente novo: cadastro, login, busca, carrinho, pedido e pagamento.
export function jornadaCompra(produtosDoTeste) {
  const inicio = Date.now();
  const pausas = [];

  const concluida = executar(produtosDoTeste, () => pausas.push(pensar()));

  jornadasConcluidas.add(concluida);
  if (concluida) {
    const tempoPausado = pausas.reduce((total, pausa) => total + pausa, 0);
    duracaoJornadaCompra.add(Date.now() - inicio - tempoPausado);
  }
}

// Devolve true se o cliente conseguiu pagar o pedido
function executar(produtosDoTeste, pausar) {
  const cliente = sortear(clientes); // massa externa (SharedArray)
  const busca = sortear(buscas);

  const token = group('01 - Cadastro e login', () => {
    const novo = novoUsuario(cliente.nome); // dados únicos
    if (auth.registrar(novo).status !== 201) return undefined;
    usuariosCadastrados.add(1);
    pausar();

    return auth.obterToken(novo.email, novo.password); // token reaproveitado nas próximas requests
  });
  if (!token) return false;

  group('02 - Busca e detalhe do produto', () => {
    auth.usuarioAutenticado(token);

    const resultado = catalogo.buscarProdutos({
      q: busca.termo,
      category: busca.categoria,
      minPrice: busca.precoMinimo,
      maxPrice: busca.precoMaximo,
      page: 1,
      limit: 10,
    });
    pausar();

    // O id vem da resposta da busca
    const ids = campo(resultado, 'items.#.id') || [];
    if (ids.length > 0) {
      const id = sortear(ids);
      catalogo.consultarProduto(id);
      catalogo.consultarEstoque(id);
    }
    pausar();
  });

  const productId = sortear(produtosDoTeste); // produto com estoque alto criado no setup()

  const carrinhoPronto = group('03 - Carrinho', () => {
    if (carrinho.adicionarItem(token, productId, 1).status !== 201) return false;
    if (cliente.quantidade > 1) carrinho.atualizarItem(token, productId, cliente.quantidade);

    const res = carrinho.consultarCarrinho(token);
    pausar();

    return check(res, {
      'carrinho contém o produto e a quantidade escolhidos': (r) => {
        const item = campo(r, 'items.0');
        return Boolean(item) && item.productId === productId && item.quantity === cliente.quantidade;
      },
    });
  });
  if (!carrinhoPronto) return false;

  return group('04 - Pedido e pagamento', () => {
    usuario.consultarPerfil(token);

    const pedido = pedidos.criarPedido(token);
    const pedidoId = campo(pedido, 'id');
    if (!pedidoId) return false;

    pedidosCriados.add(1);
    valorUltimoPedido.add(campo(pedido, 'total'));
    pausar();

    // O id do pedido criado é reaproveitado no pagamento e na consulta
    const pagamento = pedidos.atualizarStatusPedido(token, pedidoId, 'PAID');
    pedidos.consultarPedido(token, pedidoId);
    pedidos.listarPedidos(token);

    return check(pagamento, { 'pedido foi pago': (r) => campo(r, 'status') === 'PAID' });
  });
}
