# Varredura de SLO: 100 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint      | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|---------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /products | 1443     | 1263.8 ms | 2509.0 ms | 2540.9 ms | 0.00%               | LATÊNCIA |
