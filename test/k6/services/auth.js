import { ENDPOINTS } from '../config/slo.js';
import { campo, enviar } from '../utils/http.js';

export function registrar(usuario) {
  return enviar('POST', ENDPOINTS.REGISTRAR, '/auth/register', { corpo: usuario, esperado: 201 });
}

export function login(email, password) {
  return enviar('POST', ENDPOINTS.LOGIN, '/auth/login', { corpo: { email, password } });
}

// Devolve o token JWT para ser reaproveitado nas próximas requests
export function obterToken(email, password) {
  return campo(login(email, password), 'token');
}

export function usuarioAutenticado(token) {
  return enviar('GET', ENDPOINTS.AUTH_ME, '/auth/me', { token });
}
