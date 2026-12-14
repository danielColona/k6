# Evidências: endpoints fora do SLO

**SLO da API:** latência média de até 400 ms e até 1% de erros da aplicação, em todos os endpoints.

Dos 25 endpoints da API, quatro não cumprem o SLO sob carga:

| Endpoint | Violação | Carga aplicada | Latência média | Erros da aplicação |
|---|---|---|---|---|
| `POST /orders` | **Erros** | 20 pedidos/s | 55.0 ms | **85.71%** |
| `GET /orders` | **Erros** | 100 req/s | 54.3 ms | **32.87%** |
| `GET /search/products` | **Latência** | 100 req/s | **1277.9 ms** | 0.00% |
| `GET /products` | **Latência** | 100 req/s | **1000.1 ms** | 0.00% |
| `GET /products/:id` (controle) | nenhuma | 100 req/s | 3.2 ms | 0.00% |

O endpoint de controle recebeu a mesma carga e respondeu bem. Isso mostra que 100 req/s, por si só, não derrubam a API nem a máquina do teste: o problema é específico dos quatro endpoints.

## Como os endpoints foram encontrados

1. **Teste principal** ([loja.test.js](../test/k6/tests/loja.test.js)): como os thresholds são separados por endpoint, o relatório apontou direto para `POST /orders`.
2. **Varredura** ([varredura-slo.test.js](../test/k6/tests/varredura-slo.test.js)): mediu os 25 endpoints a 20 iterações/s, um de cada vez. Um endpoint lento pode atrasar os outros, e o isolamento evita apontar falsos culpados. Resultado completo em [varredura-slo-20rps.md](../reports/varredura-slo-20rps.md).
3. **Degraus de carga**: na varredura, `GET /products`, `GET /search/products` e `GET /orders` ficaram dentro do SLO, mas bem mais lentos que os outros endpoints de leitura (cerca de 55 ms contra 2 a 3 ms). Por isso foram medidos de novo com mais carga.

| Endpoint | 5/s | 20/s | 50/s | 100/s |
|---|---|---|---|---|
| `GET /products` (média) | 61.7 ms | 55.6 ms | 204.2 ms | **1000.1 ms** |
| `GET /search/products` (média) | não medido | 56.6 ms | 58.9 ms | **1277.9 ms** |
| `GET /orders` (erros) | não medido | 0.00% | **13.37%** | **32.87%** |
| `POST /orders` (erros) | **30.77%** | **85.71%** | não medido | não medido |

Nenhum dos quatro problemas aparece em um teste manual, com poucas requests espaçadas. Eles dependem do volume.

### O que conta como erro

Só entra na conta o erro **da aplicação**: status 5xx, timeout ou conexão recusada. Uma resposta 4xx, que seria causada por uma request inválida, fica de fora:

```js
// test/k6/utils/http.js
errosAplicacao.add(res.status === 0 || res.status >= 500, { name: endpoint });
```

E o SLO é um par de thresholds por endpoint:

```js
// test/k6/config/slo.js
thresholds[`http_req_duration{name:${endpoint}}`] = [`avg<=${SLO_LATENCIA_MEDIA_MS}`];
thresholds[`erros_aplicacao{name:${endpoint}}`] = [`rate<=${SLO_TAXA_ERRO}`];
```

---

## 1. `POST /orders`: a maioria dos pedidos falha

**Request** (fecha o pedido com os itens que estão no carrinho; não tem corpo):

```http
POST /orders HTTP/1.1
Host: localhost:3000
Authorization: Bearer <token do cliente>
Content-Type: application/json
```

**Resposta com erro:**

```http
HTTP/1.1 503 Service Unavailable

{"error":"Falha temporária ao processar a solicitação"}
```

**A request é válida.** Antes de cada pedido, o teste coloca no carrinho um produto com estoque de 1 milhão de unidades e só segue se a API confirmar com `201`. O pedido não falha por carrinho vazio nem por falta de estoque:

```js
// test/k6/tests/varredura-slo.test.js
[ENDPOINTS.CRIAR_PEDIDO]: ({ cliente, produto }) => {
  const adicionado = carrinho.adicionarItem(cliente.token, produto, 1).status === 201;
  if (adicionado) pedidos.criarPedido(cliente.token);
},
```

**Resultado no teste principal**, com 10 usuários comprando e 10 visitantes/s navegando ([saída completa](../reports/resumo-loja.txt)):

```
erros_aplicacao{name:POST /orders}
✗ 'rate<=0.01' rate=91.15%

✗ POST /orders retorna 201
  ↳  8% — ✓ 10 / ✗ 103

jornadas_concluidas
✗ 'rate>=0.99' rate=8.84%
```

**Impacto:** de 113 clientes que chegaram ao fechamento da compra, só 10 conseguiram. É o problema mais grave dos quatro, porque impede a venda e aparece com pouca carga: a 5 pedidos/s, 30.77% já falham ([relatório](../reports/varredura-slo-post-orders-5rps.md)).

No dashboard da mesma execução, a taxa de falhas ("Request Failed") acompanha todo o teste. Todas as 103 falhas são deste endpoint:

![Dashboard do teste principal](img/dashboard-loja.png)

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="POST /orders" -e SCAN_RPS=20 test/k6/tests/varredura-slo.test.js
```

---

## 2. `GET /orders`: a listagem de pedidos falha com volume

**Request:**

```http
GET /orders HTTP/1.1
Host: localhost:3000
Authorization: Bearer <token do cliente>
```

**Resposta com erro:** o mesmo `503` com `{"error":"Falha temporária ao processar a solicitação"}`.

**A request é válida:** a mesma request, com o mesmo token, ora responde `200`, ora `503`.

**Resultado a 100 req/s** ([relatório](../reports/varredura-slo-get-orders-100rps.md)):

| Endpoint    | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|-------------|----------|---------|---------|---------|---------------------|-------|
| GET /orders | 1001     | 54.3 ms | 61.3 ms | 79.8 ms | 32.87%              | ERROS |

O problema já aparece a 50 req/s, com 13.37% de erros ([relatório](../reports/varredura-slo-get-orders-50rps.md)). A latência continua baixa, então um teste que olhasse só o tempo de resposta não perceberia o problema.

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="GET /orders" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

---

## 3. `GET /search/products`: busca acima de 1 segundo

**Request** (termo e categoria vêm da massa [buscas.json](../test/k6/data/buscas.json)):

```http
GET /search/products?q=notebook&category=Electronics&page=1&limit=10 HTTP/1.1
Host: localhost:3000
```

**Trecho do teste:**

```js
// test/k6/tests/varredura-slo.test.js
[ENDPOINTS.BUSCAR_PRODUTOS]: () => {
  const busca = sortear(buscas);
  catalogo.buscarProdutos({ q: busca.termo, category: busca.categoria, page: 1, limit: 10 });
},
```

**Resultado a 100 req/s** ([relatório](../reports/varredura-slo-get-search-products-100rps.md)):

| Endpoint             | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|----------------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /search/products | 638      | 1277.9 ms | 2012.5 ms | 2047.5 ms | 0.00%               | LATÊNCIA |

A média fica em cerca de três vezes o limite do SLO. Com respostas tão lentas, o k6 chegou ao limite de 100 VUs e não conseguiu manter as 100 req/s. A carga que a API recebeu de fato foi menor, ou seja, o resultado não exagera o problema.

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="GET /search/products" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

---

## 4. `GET /products`: listagem acima do limite

**Request:**

```http
GET /products?category=Electronics&minPrice=40&page=1&limit=10 HTTP/1.1
Host: localhost:3000
```

**Resultado a 100 req/s** ([relatório](../reports/varredura-slo-get-products-100rps.md)):

| Endpoint      | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|---------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /products | 909      | 1000.1 ms | 2504.8 ms | 2532.4 ms | 0.00%               | LATÊNCIA |

A latência sobe em degraus conforme o volume: 55.6 ms a 20 req/s, 204.2 ms a 50 req/s e 1000.1 ms a 100 req/s. O mesmo degrau aparece no gráfico de duração do dashboard acima, quando o rampup passa de 25 a 30 req/s.

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="GET /products" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

---

## Condições das medições

- Execuções em 13/12/2026, com k6 v2.4.0 e Node.js 24, no Windows 11. API e k6 na mesma máquina (8 núcleos).
- As medições por endpoint duraram 10 segundos cada; a varredura dos 25 endpoints, 5 segundos em cada um.
- Algumas execuções rodaram ao mesmo tempo, em instâncias separadas da API. Por isso as de 100 req/s foram repetidas, e o resultado se manteve: `GET /products` com 1066 e 1000 ms, `GET /search/products` com 1278 ms nas duas vezes e `GET /orders` com 37% e 33% de erros. As tabelas trazem a segunda medição.
- Os testes foram feitos a partir do Swagger, sem consultar o código da API. Este documento prova os sintomas; a causa de cada um não foi investigada.
