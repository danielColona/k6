// VARIÁVEIS DE AMBIENTE
// Toda configuração que muda de máquina para máquina (ou de execução para execução) entra por aqui.
// Uso: k6 run -e BASE_URL=http://192.168.0.10:3000 -e VUS=20 test/k6/tests/loja.test.js

function numero(nome, padrao) {
  const valor = __ENV[nome];
  if (valor === undefined || valor === '') return padrao;

  const convertido = Number(valor);
  if (!Number.isFinite(convertido) || convertido <= 0) {
    throw new Error(`Variável de ambiente ${nome} inválida: "${valor}" (esperado um número maior que zero)`);
  }
  return convertido;
}

export const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');

// Usuário de demonstração documentado no README da API
export const ADMIN_EMAIL = __ENV.ADMIN_EMAIL || 'admin@ecommerce.local';
export const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || '123456';

// Senha usada nos usuários criados pelo próprio teste
export const USER_PASSWORD = __ENV.USER_PASSWORD || 'Senha@123';

export const TIMEOUT = __ENV.TIMEOUT || '15s';

// Carga do teste principal (loja.test.js)
export const VUS = Math.ceil(numero('VUS', 10)); // pico de usuários virtuais do modelo fechado
export const RPS = Math.ceil(numero('RPS', 10)); // pico de iterações por segundo do modelo aberto
export const DURACAO = __ENV.DURACAO || '1m'; // tempo de carga constante entre o rampup e o rampdown
export const CENARIO = __ENV.CENARIO || 'todos'; // fechado | aberto | todos

// Think time, em segundos
export const THINK_TIME_MIN = numero('THINK_TIME_MIN', 1);
export const THINK_TIME_MAX = numero('THINK_TIME_MAX', 3);

// Carga da varredura (varredura-slo.test.js)
export const SCAN_RPS = Math.ceil(numero('SCAN_RPS', 20));
export const SCAN_DURATION = Math.ceil(numero('SCAN_DURATION', 15)); // segundos por endpoint
export const SCAN_INTERVALO = Math.ceil(numero('SCAN_INTERVALO', 10)); // segundos entre um endpoint e o próximo
export const SCAN_ONLY = __ENV.SCAN_ONLY || ''; // filtro opcional, ex.: "GET /products"
