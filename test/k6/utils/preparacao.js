import { fail, sleep } from 'k6';
import { ADMIN_EMAIL, ADMIN_PASSWORD, BASE_URL } from '../config/ambiente.js';
import { criarCategoria, criarProduto, removerProduto, status } from '../services/catalogo.js';
import { obterToken } from '../services/auth.js';
import { novaCategoria, novoProduto } from './gerador.js';
import { campo } from './http.js';

// Repete a preparação quando a API falha, para que um erro intermitente não derrube o teste inteiro.
export function tentar(descricao, acao, tentativas = 5) {
  for (let i = 0; i < tentativas; i++) {
    const resultado = acao();
    if (resultado !== undefined) return resultado;
    sleep(1);
  }
  return fail(`Preparação interrompida: não foi possível ${descricao} em ${BASE_URL}`);
}

// Usado no setup(): roda uma vez, antes da carga, e devolve os dados compartilhados com todos os VUs.
// Os produtos têm estoque alto para que o teste não provoque 409 (estoque insuficiente),
// que seria um erro causado pelo teste e não pela aplicação.
export function prepararLoja(quantidadeProdutos) {
  if (status().status !== 200) fail(`API fora do ar em ${BASE_URL}. Suba a aplicação antes de rodar o teste.`);

  const tokenAdmin = tentar('autenticar o admin', () => obterToken(ADMIN_EMAIL, ADMIN_PASSWORD));
  const categoriaId = tentar('criar a categoria', () => campo(criarCategoria(tokenAdmin, novaCategoria()), 'id'));

  const produtos = [];
  for (let i = 0; i < quantidadeProdutos; i++) {
    produtos.push(tentar('criar o produto', () => campo(criarProduto(tokenAdmin, novoProduto(categoriaId)), 'id')));
  }

  return { tokenAdmin, categoriaId, produtos };
}

// Usado no teardown(): remove os produtos criados no setup.
export function limparLoja({ tokenAdmin, produtos }) {
  produtos.forEach((id) => removerProduto(tokenAdmin, id));
}
