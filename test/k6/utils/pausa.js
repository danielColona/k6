import { sleep } from 'k6';
import { THINK_TIME_MAX, THINK_TIME_MIN } from '../config/ambiente.js';

// THINK TIME
// Pausa aleatória que simula o usuário lendo a página antes da próxima ação.
// Devolve o tempo pausado (ms) para que possa ser descontado das medições.
export function pensar() {
  const segundos = THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN);
  sleep(segundos);
  return segundos * 1000;
}
