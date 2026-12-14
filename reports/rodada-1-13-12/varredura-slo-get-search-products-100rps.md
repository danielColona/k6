# Varredura de SLO: 100 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint             | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|----------------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /search/products | 638      | 1277.9 ms | 2012.5 ms | 2047.5 ms | 0.00%               | LATÊNCIA |
