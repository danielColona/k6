# Testes de performance com k6: API de e-commerce

Projeto de testes de performance da [E-commerce Performance Lab API](https://github.com/tiagotaq/ecommerce_performance_lab_api), feito com [k6](https://k6.io) para o desafio de performance da PGATS.

| Entregável | Onde está |
|---|---|
| Código dos testes | [test/k6](test/k6) |
| HTML do web dashboard | [Abrir os gráficos no navegador](https://danielcolona.github.io/k6/reports/dashboard-loja.html) (arquivo no repositório: [reports/dashboard-loja.html](reports/dashboard-loja.html)) |
| Bônus: endpoints fora do SLO | [docs/evidencias-slo.md](docs/evidencias-slo.md) |

## Como rodar

Pré-requisitos: [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) (usado aqui: v2.4.0), Node.js 18 ou superior e Git.

**1. Suba a API** em um terminal, fora desta pasta:

```bash
git clone https://github.com/tiagotaq/ecommerce_performance_lab_api
cd ecommerce_performance_lab_api
npm install
npm start
```

**2. Rode os testes** em outro terminal, na raiz deste repositório:

```bash
# Teste principal (2 min): modelo fechado e modelo aberto ao mesmo tempo
k6 run test/k6/tests/loja.test.js

# Varredura de SLO (cerca de 11 min): mede os 25 endpoints, um de cada vez
k6 run test/k6/tests/varredura-slo.test.js

# Um endpoint só, com mais carga (cerca de 30 s). É assim que aparecem os problemas de latência
k6 run -e SCAN_ONLY="GET /search/products" -e SCAN_RPS=100 test/k6/tests/varredura-slo.test.js
```

**3. Para gerar o HTML do web dashboard:**

```powershell
# PowerShell
$env:K6_WEB_DASHBOARD="true"; $env:K6_WEB_DASHBOARD_EXPORT="reports/dashboard-loja.html"
k6 run test/k6/tests/loja.test.js
```

```bash
# Bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=reports/dashboard-loja.html k6 run test/k6/tests/loja.test.js
```

> **O teste termina com thresholds reprovados, e isso é o esperado.** Os thresholds são o SLO da API, e a API tem endpoints que não cumprem esse SLO. O k6 sai com código 99 e aponta quais são. A análise está em [docs/evidencias-slo.md](docs/evidencias-slo.md).

## Estrutura

```
test/k6/
├── tests/        o que se executa com "k6 run"
│   ├── loja.test.js             teste principal
│   └── varredura-slo.test.js    mede cada endpoint isolado e compara com o SLO
├── flows/        jornadas do usuário: compra e navegação no catálogo
├── services/     uma função por endpoint: auth, catálogo, carrinho, pedidos, usuário
├── config/       variáveis de ambiente, cenários de carga e SLO
├── utils/        requests, dados únicos, métricas, think time, setup e relatório
└── data/         massa de teste em JSON
```

Os arquivos `test.js`, `teststage.js` e `testpost.js`, na raiz, são os exercícios de aula que serviram de base.

## Onde cada conceito foi aplicado

| # | Conceito | Arquivo |
|---|---|---|
| 1 | [Rampup e rampdown](#1-rampup-e-rampdown-stages) | [config/cenarios.js](test/k6/config/cenarios.js) |
| 2 | [Think time](#2-think-time-sleep) | [utils/pausa.js](test/k6/utils/pausa.js) |
| 3 | [Checks](#3-checks) | [utils/http.js](test/k6/utils/http.js) |
| 4 | [Thresholds](#4-thresholds) | [config/slo.js](test/k6/config/slo.js) |
| 5 | [Geração dinâmica de dados](#5-geração-dinâmica-de-dados-únicos) | [utils/gerador.js](test/k6/utils/gerador.js) |
| 6 | [Reaproveitamento de dados](#6-reaproveitamento-de-dados-de-outra-request) | [flows/jornadaCompra.js](test/k6/flows/jornadaCompra.js) |
| 7 | [Variáveis de ambiente](#7-variáveis-de-ambiente) | [config/ambiente.js](test/k6/config/ambiente.js) |
| 8 | [SharedArray (data driven)](#8-massa-externa-com-sharedarray-data-driven-test) | [utils/massa.js](test/k6/utils/massa.js) |
| 9 | [Função setup](#9-função-setup) | [utils/preparacao.js](test/k6/utils/preparacao.js) |
| 10 | [Métricas customizadas](#10-métricas-customizadas) | [utils/metricas.js](test/k6/utils/metricas.js) |
| 11 | [Modelo fechado](#11-modelo-fechado) | [config/cenarios.js](test/k6/config/cenarios.js) |
| 12 | [Modelo aberto](#12-modelo-aberto) | [config/cenarios.js](test/k6/config/cenarios.js) |
| 13 | [Modularização](#13-modularização) | [test/k6](test/k6) |

### 1. Rampup e rampdown (stages)

Em [config/cenarios.js](test/k6/config/cenarios.js). Os dois cenários sobem a carga aos poucos, mantêm e depois reduzem:

```js
stages: [
  { duration: '30s', target: VUS },     // rampup
  { duration: DURACAO, target: VUS },   // carga constante
  { duration: '30s', target: 0 },       // rampdown
],
```

### 2. Think time (sleep)

Em [utils/pausa.js](test/k6/utils/pausa.js). A função `pensar()` faz um `sleep` aleatório, de 1 a 3 segundos por padrão, entre as ações da jornada de compra:

```js
const segundos = THINK_TIME_MIN + Math.random() * (THINK_TIME_MAX - THINK_TIME_MIN);
sleep(segundos);
```

O cenário de modelo aberto não usa think time de propósito: nele o ritmo é definido pelo executor, não pelo usuário virtual.

### 3. Checks

Em [utils/http.js](test/k6/utils/http.js), toda request tem o status comparado com o que o Swagger documenta:

```js
check(res, { [`${endpoint} retorna ${esperado}`]: (r) => r.status === esperado }, { name: endpoint });
```

Há também checks de regra de negócio em [flows/jornadaCompra.js](test/k6/flows/jornadaCompra.js) (o carrinho tem o produto e a quantidade escolhidos, o pedido ficou com status `PAID`) e em [flows/navegacaoCatalogo.js](test/k6/flows/navegacaoCatalogo.js) (a página de produtos não veio vazia).

### 4. Thresholds

Em [config/slo.js](test/k6/config/slo.js). O SLO vira um par de thresholds para **cada endpoint**, filtrado pela tag `name`. Assim o resultado aponta o endpoint com problema, em vez de escondê-lo na média geral:

```js
thresholds[`http_req_duration{name:${endpoint}}`] = [`avg<=${SLO_LATENCIA_MEDIA_MS}`]; // 400 ms
thresholds[`erros_aplicacao{name:${endpoint}}`] = [`rate<=${SLO_TAXA_ERRO}`];          // 1%
```

Em [tests/loja.test.js](test/k6/tests/loja.test.js) ficam os thresholds gerais: `http_req_failed`, `checks`, `dropped_iterations` e as métricas customizadas.

### 5. Geração dinâmica de dados únicos

Em [utils/gerador.js](test/k6/utils/gerador.js). A API responde `409` se o e-mail já estiver cadastrado, então cada usuário, categoria e produto recebe um identificador único:

```js
return `${Date.now()}-${exec.vu.idInTest}-${exec.vu.iterationInInstance}-${aleatorio}`;
```

A combinação de VU e iteração não se repete dentro de uma execução. O timestamp e o sufixo aleatório evitam colisão entre execuções diferentes.

### 6. Reaproveitamento de dados de outra request

Em [flows/jornadaCompra.js](test/k6/flows/jornadaCompra.js):

- o **token** devolvido por `POST /auth/login` é usado no carrinho, no perfil e nos pedidos;
- o **id do produto** devolvido por `GET /search/products` é usado para consultar o detalhe e o estoque;
- o **id do pedido** devolvido por `POST /orders` é usado para pagar e consultar o pedido.

```js
const pedido = pedidos.criarPedido(token);
const pedidoId = campo(pedido, 'id');
// ...
const pagamento = pedidos.atualizarStatusPedido(token, pedidoId, 'PAID');
```

### 7. Variáveis de ambiente

Em [config/ambiente.js](test/k6/config/ambiente.js), lidas de `__ENV`, com valor padrão e validação. Exemplo:

```bash
k6 run -e BASE_URL=http://localhost:3000 -e VUS=20 -e RPS=30 test/k6/tests/loja.test.js
```

| Variável | Padrão | Para que serve |
|---|---|---|
| `BASE_URL` | `http://localhost:3000` | Endereço da API |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | usuário de demonstração da API | Login usado no `setup` |
| `USER_PASSWORD` | `Senha@123` | Senha dos usuários criados pelo teste |
| `TIMEOUT` | `15s` | Tempo máximo de cada request |
| `VUS` | `10` | Pico de usuários virtuais (modelo fechado) |
| `RPS` | `10` | Pico de iterações por segundo (modelo aberto) |
| `DURACAO` | `1m` | Tempo de carga constante |
| `CENARIO` | `todos` | `fechado`, `aberto` ou `todos` |
| `THINK_TIME_MIN`, `THINK_TIME_MAX` | `1` e `3` | Limites do think time, em segundos |
| `SCAN_RPS` | `20` | Varredura: iterações por segundo |
| `SCAN_DURATION` | `15` | Varredura: segundos em cada endpoint |
| `SCAN_INTERVALO` | `10` | Varredura: segundos entre um endpoint e o próximo |
| `SCAN_ONLY` | vazio | Varredura: mede só um endpoint, ex.: `"GET /products"` |

### 8. Massa externa com SharedArray (data driven test)

Em [utils/massa.js](test/k6/utils/massa.js). Os arquivos [data/clientes.json](test/k6/data/clientes.json) e [data/buscas.json](test/k6/data/buscas.json) são lidos uma vez e compartilhados entre os VUs:

```js
export const buscas = new SharedArray('buscas', () => JSON.parse(open('../data/buscas.json')));
```

Cada iteração sorteia um cliente (nome e quantidade a comprar) e uma busca (termo, categoria e faixa de preço).

### 9. Função setup

Chamada em [tests/loja.test.js](test/k6/tests/loja.test.js) e implementada em [utils/preparacao.js](test/k6/utils/preparacao.js). Roda uma vez, antes da carga:

1. confere se a API está no ar e interrompe com uma mensagem clara se não estiver;
2. autentica o admin;
3. cria uma categoria e 20 produtos com estoque alto, e devolve os ids para todos os VUs.

O estoque alto evita respostas `409` por falta de produto, que seriam erros causados pelo teste e não pela aplicação. O `teardown` remove os produtos no final.

### 10. Métricas customizadas

Em [utils/metricas.js](test/k6/utils/metricas.js), com os quatro tipos do k6:

| Métrica | Tipo | O que mede |
|---|---|---|
| `erros_aplicacao` | Rate | Só erros da aplicação (5xx, timeout, conexão recusada). Respostas 4xx ficam de fora, como pede o SLO |
| `jornadas_concluidas` | Rate | Quantas jornadas chegaram ao pedido pago |
| `duracao_jornada_compra` | Trend | Duração da jornada completa, sem o think time |
| `pedidos_criados`, `usuarios_cadastrados` | Counter | Volume de negócio gerado |
| `valor_ultimo_pedido` | Gauge | Valor do último pedido fechado |

### 11. Modelo fechado

Cenário `fechado` em [config/cenarios.js](test/k6/config/cenarios.js), com o executor `ramping-vus`. A carga é a quantidade de **usuários virtuais**, cada um fazendo a [jornada de compra](test/k6/flows/jornadaCompra.js) completa. Se a API fica lenta, o número de requests cai junto.

### 12. Modelo aberto

Cenário `aberto` em [config/cenarios.js](test/k6/config/cenarios.js), com o executor `ramping-arrival-rate`. A carga é o **throughput**: as iterações da [navegação no catálogo](test/k6/flows/navegacaoCatalogo.js) começam no ritmo definido em `RPS`, mesmo que a API fique lenta.

A [varredura de SLO](test/k6/tests/varredura-slo.test.js) também usa modelo aberto (`constant-arrival-rate`), para que todos os endpoints recebam exatamente a mesma carga.

### 13. Modularização

Cada camada só conhece a de baixo: `tests` → `flows` → `services` → `utils/http.js`. Uma mudança de rota mexe em um único arquivo de `services/`, e os dois testes reaproveitam os mesmos módulos. Token, tags, check de status e métrica de erro ficam em um ponto só, a função `enviar()` de [utils/http.js](test/k6/utils/http.js).
