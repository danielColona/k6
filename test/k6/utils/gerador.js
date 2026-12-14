import exec from 'k6/execution';
import { USER_PASSWORD } from '../config/ambiente.js';

// GERAÇÃO DINÂMICA DE DADOS ÚNICOS
// VU + iteração nunca se repetem dentro de uma execução; o timestamp evita colisão entre
// execuções diferentes contra a mesma API; o sufixo aleatório cobre o setup e execuções paralelas.
export function idUnico() {
  const aleatorio = Math.random().toString(36).slice(2, 8);
  return `${Date.now()}-${exec.vu.idInTest}-${exec.vu.iterationInInstance}-${aleatorio}`;
}

export function novoUsuario(nome = 'Cliente K6') {
  return {
    name: nome,
    email: `k6-${idUnico()}@teste.local`, // a API responde 409 se o e-mail já existir
    password: USER_PASSWORD,
  };
}

export function novaCategoria() {
  return { name: `Categoria K6 ${idUnico()}` };
}

export function novoProduto(categoryId, stock = 1000000) {
  return {
    name: `Produto K6 ${idUnico()}`,
    description: 'Produto criado pelo teste de performance',
    categoryId,
    price: Number((10 + Math.random() * 990).toFixed(2)),
    stock,
  };
}

export function sortear(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}
