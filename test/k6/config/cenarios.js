import { CENARIO, DURACAO, RPS, VUS } from './ambiente.js';

const todos = {
  // MODELO FECHADO: a carga é a quantidade de usuários virtuais.
  // Se a API ficar lenta, cada VU demora mais e o número de requests cai junto.
  fechado: {
    exec: 'comprar',
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '30s', target: VUS }, // rampup
      { duration: DURACAO, target: VUS }, // carga constante
      { duration: '30s', target: 0 }, // rampdown
    ],
    gracefulRampDown: '30s', // deixa a compra em andamento terminar
  },

  // MODELO ABERTO: a carga é o throughput (iterações por segundo).
  // As iterações continuam chegando no mesmo ritmo, mesmo que a API fique lenta.
  aberto: {
    exec: 'navegar',
    executor: 'ramping-arrival-rate',
    startRate: 1,
    timeUnit: '1s',
    stages: [
      { duration: '30s', target: RPS }, // rampup
      { duration: DURACAO, target: RPS }, // throughput constante
      { duration: '30s', target: 0 }, // rampdown
    ],
    preAllocatedVUs: RPS * 2,
    maxVUs: RPS * 10,
  },
};

export function montarCenarios() {
  if (CENARIO === 'todos') return todos;
  if (!todos[CENARIO]) throw new Error(`CENARIO="${CENARIO}" inválido. Use fechado, aberto ou todos.`);
  return { [CENARIO]: todos[CENARIO] };
}
