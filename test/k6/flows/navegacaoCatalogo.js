import { check, group } from 'k6';
import * as catalogo from '../services/catalogo.js';
import { sortear } from '../utils/gerador.js';
import { campo } from '../utils/http.js';
import { buscas } from '../utils/massa.js';

// Visitante anônimo navegando no catálogo. Não tem think time: no modelo aberto
// quem define o ritmo é o executor, e não o usuário virtual.
export function navegacaoCatalogo() {
  const busca = sortear(buscas); // massa externa (SharedArray)

  group('Navegação no catálogo', () => {
    catalogo.listarCategorias();

    const pagina = catalogo.listarProdutos({
      category: busca.categoria,
      minPrice: busca.precoMinimo,
      maxPrice: busca.precoMaximo,
      page: 1,
      limit: 10,
    });

    const ids = campo(pagina, 'items.#.id') || [];
    check(ids, { 'página de produtos não veio vazia': (lista) => lista.length > 0 });

    // O id vem da listagem
    if (ids.length > 0) catalogo.consultarProduto(sortear(ids));
  });
}
