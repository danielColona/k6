import { ENDPOINTS } from '../config/slo.js';
import { enviar } from '../utils/http.js';

export function consultarPerfil(token) {
  return enviar('GET', ENDPOINTS.CONSULTAR_PERFIL, '/users/me', { token });
}

export function atualizarPerfil(token, alteracoes) {
  return enviar('PATCH', ENDPOINTS.ATUALIZAR_PERFIL, '/users/me', { token, corpo: alteracoes });
}
