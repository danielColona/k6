import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL, TIMEOUT } from '../config/ambiente.js';
import { errosAplicacao } from './metricas.js';

// Ponto único de saída das requests. Centraliza token, tags, check de status e métrica de erro.
//
// endpoint: valor de ENDPOINTS. Vira a tag "name", para que /products/1 e /products/2
//           sejam agrupados na mesma linha do relatório.
// esperado: status de sucesso segundo o Swagger.
export function enviar(metodo, endpoint, caminho, { corpo, token, esperado = 200 } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = http.request(metodo, `${BASE_URL}${caminho}`, corpo ? JSON.stringify(corpo) : null, {
    headers,
    timeout: TIMEOUT,
    tags: { name: endpoint },
  });

  errosAplicacao.add(res.status === 0 || res.status >= 500, { name: endpoint });

  check(res, { [`${endpoint} retorna ${esperado}`]: (r) => r.status === esperado }, { name: endpoint });

  return res;
}

// Lê um campo do JSON sem quebrar a iteração quando a API responde com erro.
export function campo(res, seletor) {
  if (res.status < 200 || res.status >= 300 || !res.body) return undefined;
  try {
    return res.json(seletor);
  } catch (_) {
    return undefined;
  }
}

export function queryString(filtros) {
  return Object.entries(filtros)
    .filter(([, valor]) => valor !== undefined && valor !== null && valor !== '')
    .map(([chave, valor]) => `${chave}=${encodeURIComponent(valor)}`)
    .join('&');
}
