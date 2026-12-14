# Evidências: endpoints fora do SLO

**SLO da API:** latência média de até 400 ms e até 1% de erros da aplicação, em todos os endpoints.

Os 25 endpoints da API foram medidos um de cada vez, com 20 e com 100 iterações por segundo. Quatro apresentaram lentidão ou erros acima do esperado, e o problema se repetiu nas duas rodadas de medição:

| Endpoint | Violação | Carga | 1ª rodada (13/12) | 2ª rodada (14/12) |
|---|---|---|---|---|
| [`POST /orders`](#1-post-orders-a-maioria-dos-pedidos-falha) | **Erros** | 20/s | **85,71%** de erros | **90,37%** de erros |
| [`GET /orders`](#2-get-orders-a-listagem-de-pedidos-falha-com-volume) | **Erros** | 100/s | **32,87%** de erros | **34,44%** de erros |
| [`GET /search/products`](#3-get-searchproducts-a-busca-leva-quase-2-segundos) | **Latência** | 100/s | média de **1277,9 ms** | média de **1883,8 ms** |
| [`GET /products`](#4-get-products-a-listagem-passa-de-1-segundo) | **Latência** | 100/s | média de **1000,1 ms** | média de **1263,8 ms** |

A latência da 2ª rodada é maior porque o teste foi corrigido. Na 1ª, o limite de 100 VUs derrubava o ritmo quando as respostas demoravam, e a busca recebeu só 638 das 1000 requests previstas. Na 2ª, com até 300 VUs, recebeu 1394 das 1500. Os relatórios estão em [rodada-1-13-12](../reports/rodada-1-13-12) e [rodada-2-14-12](../reports/rodada-2-14-12).

Com 100/s, `POST /auth/login` e `POST /auth/register` também saem do SLO, mas por um motivo diferente: a API chega ao limite de capacidade. Eles estão em uma [seção separada](#5-login-e-cadastro-limite-de-capacidade).

Os outros 19 endpoints ficaram dentro do SLO nas duas cargas, sem nenhum erro e com média de no máximo 4,3 ms. Tabelas completas: [20/s](../reports/rodada-2-14-12/varredura-slo-20rps.md) e [100/s](../reports/rodada-2-14-12/varredura-slo-100rps.md).

## Como os endpoints foram encontrados

1. **Teste principal** ([loja.test.js](../test/k6/tests/loja.test.js)): os thresholds são separados por endpoint, então o relatório apontou direto para `POST /orders`.
2. **Varredura a 20/s** ([varredura-slo.test.js](../test/k6/tests/varredura-slo.test.js)): confirmou `POST /orders` e levantou três suspeitos. `GET /products`, `GET /search/products` e `GET /orders` estavam dentro do SLO, mas com cerca de 55 ms, enquanto as outras leituras levavam de 2 a 3 ms.
3. **Varredura a 100/s**: com mais carga, os três suspeitos saíram do SLO.
4. **Degraus de carga**: os quatro foram medidos também a 5/s e a 50/s, para mostrar em que ponto o problema começa.

| Endpoint | 5/s | 20/s | 50/s | 100/s |
|---|---|---|---|---|
| `POST /orders` (erros) | **21,33%** | **89,37%** | **88,13%** | **88,74%** |
| `GET /orders` (erros) | 0,00% | 0,00% | **13,85%** | **29,27%** |
| `GET /search/products` (média) | 60,2 ms | 54,8 ms | 59,3 ms | **1881,0 ms** |
| `GET /products` (média) | 60,0 ms | 54,7 ms | 199,8 ms | **1062,9 ms** |

Medições da 2ª rodada. Em negrito, os valores fora do SLO. Nenhum desses problemas aparece em um teste manual, com poucas requests espaçadas: eles dependem do volume.

O que pesa é o volume total da API, e não só o do endpoint. No teste principal, `GET /products` recebeu apenas 10 req/s e mesmo assim a mediana foi de 204 ms, o mesmo patamar de 50 req/s na medição isolada. A API inteira recebia cerca de 40 req/s naquele momento.

### O que conta como erro

Só entra na conta o erro **da aplicação**: status 5xx, timeout ou falha de conexão. Uma resposta 4xx, que seria causada por uma request inválida, fica de fora:

```js
// test/k6/utils/http.js
errosAplicacao.add(res.status === 0 || res.status >= 500, { name: endpoint });
```

O SLO é um par de thresholds por endpoint. O filtro seleciona só as requests do endpoint medido, sem as de preparação:

```js
// test/k6/config/slo.js
thresholds[`http_req_duration${filtro(endpoint)}`] = [`avg<=${SLO_LATENCIA_MEDIA_MS}`];
thresholds[`erros_aplicacao${filtro(endpoint)}`] = [`rate<=${SLO_TAXA_ERRO}`];
```

### A lentidão é do endpoint, não da API inteira

Uma API sobrecarregada deixaria todos os endpoints lentos. Para descartar essa hipótese, `GET /products/:id` foi medido a 5 req/s, na mesma instância da API, enquanto outro endpoint recebia 100 req/s:

| Endpoint sob carga | Latência média dele | `GET /products/:id` no mesmo período |
|---|---|---|
| `GET /search/products` | **1935,2 ms** | 3,1 ms |
| `GET /products` | **1869,5 ms** | 3,4 ms |
| `POST /auth/login` | **4693,1 ms** | **7067,7 ms** |

Nos dois primeiros casos, o detalhe do produto continua respondendo em cerca de 3 ms. A API tem folga, e a lentidão é do próprio endpoint. No login acontece o contrário: a API inteira fica lenta. Por isso ele está em uma seção separada.

Para reproduzir, use dois terminais e inicie o segundo comando cerca de 20 segundos depois do primeiro:

```bash
k6 run -e SCAN_ONLY="GET /products/:id" -e SCAN_RPS=5 -e SCAN_DURATION=75 test/k6/tests/varredura-slo.test.js
k6 run -e SCAN_ONLY="GET /search/products" -e SCAN_RPS=100 -e SCAN_DURATION=20 test/k6/tests/varredura-slo.test.js
```

### Como ler os gráficos

O primeiro print é do teste principal. Os outros são de execuções que medem um único endpoint. Neles, os primeiros 12 segundos são o `setup`, que cadastra os clientes do teste sem carga. A medição começa quando a linha verde (requests por segundo) sobe.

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

**Impacto:** de 113 clientes que chegaram ao fechamento da compra, só 10 conseguiram. É o problema mais grave dos quatro, porque impede a venda e aparece com pouca carga: a 5 pedidos/s, 21,33% já falham.

No [dashboard do teste principal](https://danielcolona.github.io/k6/reports/dashboard-loja.html), a taxa de falhas ("Request Failed") acompanha todo o teste. Todas as 103 falhas são deste endpoint:

![Dashboard do teste principal: falhas durante toda a execução](img/dashboard-loja.png)

**Resultado isolado, a 20 pedidos/s** ([dashboard](https://danielcolona.github.io/k6/reports/rodada-2-14-12/dashboard-post-orders.html)):

| Endpoint     | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|--------------|----------|---------|---------|---------|---------------------|-------|
| POST /orders | 301      | 55.6 ms | 63.5 ms | 71.2 ms | 90.37%              | ERROS |

![Dashboard de POST /orders a 20 pedidos por segundo: falhas em torno de 45% do total de requests](img/dashboard-post-orders.png)

O gráfico mostra falhas em torno de 45%, e não 90,37%, porque conta todas as requests: para cada pedido há uma adição ao carrinho, que funciona.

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

```js
// test/k6/tests/varredura-slo.test.js
[ENDPOINTS.LISTAR_PEDIDOS]: ({ cliente }) => pedidos.listarPedidos(cliente.token),
```

**Resultado a 100 req/s** ([dashboard](https://danielcolona.github.io/k6/reports/rodada-2-14-12/dashboard-get-orders.html)):

| Endpoint    | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|-------------|----------|---------|---------|---------|---------------------|-------|
| GET /orders | 1501     | 54.1 ms | 61.1 ms | 78.4 ms | 34.44%              | ERROS |

![Dashboard de GET /orders a 100 requests por segundo: falhas entre 25% e 55%, com latência estável](img/dashboard-get-orders.png)

As falhas (linha roxa) começam junto com a carga, e a latência (linha azul) continua em cerca de 60 ms. Um teste que olhasse só o tempo de resposta não perceberia o problema. Ele já aparece a 50 req/s, com 13,85% de erros.

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="GET /orders" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

---

## 3. `GET /search/products`: a busca leva quase 2 segundos

**Request** (termo e categoria vêm da massa [buscas.json](../test/k6/data/buscas.json)):

```http
GET /search/products?q=notebook&category=Electronics&page=1&limit=10 HTTP/1.1
Host: localhost:3000
```

```js
// test/k6/tests/varredura-slo.test.js
[ENDPOINTS.BUSCAR_PRODUTOS]: () => {
  const busca = sortear(buscas);
  catalogo.buscarProdutos({ q: busca.termo, category: busca.categoria, page: 1, limit: 10 });
},
```

**Resultado a 100 req/s** ([dashboard](https://danielcolona.github.io/k6/reports/rodada-2-14-12/dashboard-get-search-products.html)):

| Endpoint             | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|----------------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /search/products | 1394     | 1883.8 ms | 2012.8 ms | 2037.5 ms | 0.00%               | LATÊNCIA |

![Dashboard de GET /search/products a 100 requests por segundo: latência sobe para 2 segundos e fica nesse patamar](img/dashboard-get-search-products.png)

A latência (linha azul) salta para 2 segundos e fica lá até o fim, com média de mais de quatro vezes o limite do SLO. O pico roxo no início é uma falha de `POST /orders` durante o `setup`, e não da busca, que não teve nenhum erro.

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="GET /search/products" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

---

## 4. `GET /products`: a listagem passa de 1 segundo

**Request** (categoria e preço mínimo vêm da mesma massa):

```http
GET /products?category=Electronics&minPrice=40&page=1&limit=10 HTTP/1.1
Host: localhost:3000
```

```js
// test/k6/tests/varredura-slo.test.js
[ENDPOINTS.LISTAR_PRODUTOS]: () => {
  const busca = sortear(buscas);
  catalogo.listarProdutos({ category: busca.categoria, minPrice: busca.precoMinimo, page: 1, limit: 10 });
},
```

**Resultado a 100 req/s** ([dashboard](https://danielcolona.github.io/k6/reports/rodada-2-14-12/dashboard-get-products.html)):

| Endpoint      | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|---------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /products | 1443     | 1263.8 ms | 2509.0 ms | 2540.9 ms | 0.00%               | LATÊNCIA |

![Dashboard de GET /products a 100 requests por segundo: latência alterna entre 800 ms e 2,5 segundos](img/dashboard-get-products.png)

A latência sobe em degraus conforme o volume: 54,7 ms a 20 req/s, 199,8 ms a 50 req/s e mais de 1 segundo a 100 req/s, com p(95) de 2,5 segundos. Aqui também o pico roxo no início vem do `setup`.

**Para reproduzir:**

```bash
k6 run -e SCAN_ONLY="GET /products" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

---

## 5. Login e cadastro: limite de capacidade

| Endpoint | 20/s | 100/s |
|---|---|---|
| `POST /auth/login` | 42,2 ms, 0,00% de erros | **8872,2 ms**, **23,65%** de erros |
| `POST /auth/register` | 99,4 ms, 0,00% de erros | **8574,7 ms**, **23,29%** de erros |

Estes dois também descumprem o SLO a 100/s, mas não foram contados com os quatro anteriores porque o comportamento é outro:

- Os erros são timeouts e conexões encerradas, e não respostas `503`.
- A API não consegue atender no ritmo em que as requests chegam, e a fila só cresce. O k6 chegou ao limite de 300 VUs, e só 537 dos 1500 logins previstos chegaram a terminar, com sucesso ou com erro.
- A API inteira trava junto. Durante a carga de login, `GET /products/:id` passou de 11,9 ms para 7067,7 ms.

A causa mais provável é o custo de CPU do hash de senha: a API usa a biblioteca `bcryptjs`. Essa hipótese não foi confirmada.

---

## Condições das medições

- Ambiente: k6 v2.4.0, Node.js 24 e Windows 11, com a API e o k6 na mesma máquina (8 núcleos).
- **1ª rodada, 13/12/2026, das 23h45 às 23h53:** 10 segundos por medição (5 na varredura completa). Algumas execuções rodaram ao mesmo tempo, em instâncias separadas da API, e as tabelas incluem as requests de preparação.
- **2ª rodada, 14/12/2026, das 00h08 às 00h45:** 15 segundos por medição, uma de cada vez, com a API reiniciada antes de cada bloco. A exceção é o teste com dois endpoints ao mesmo tempo. As tabelas contam só as requests do endpoint medido.
- O teste principal é da 1ª rodada. Repetido sozinho na 2ª, deu resultado equivalente: 87,50% de erros em `POST /orders` ([saída completa](../reports/rodada-2-14-12/resumo-loja.txt)).
- Os testes foram feitos a partir do Swagger e do README da API, sem ler o código-fonte. Este documento prova os sintomas; a causa de cada um não foi investigada.
