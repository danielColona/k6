# Varredura de SLO: 100 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint      | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|---------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /products | 909      | 1000.1 ms | 2504.8 ms | 2532.4 ms | 0.00%               | LATÊNCIA |
