import { SharedArray } from 'k6/data';

// DATA DRIVEN COM SHARED ARRAY
// O arquivo é lido uma única vez e a memória é compartilhada entre todos os VUs.
export const clientes = new SharedArray('clientes', () => JSON.parse(open('../data/clientes.json')));
export const buscas = new SharedArray('buscas', () => JSON.parse(open('../data/buscas.json')));
