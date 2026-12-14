# Varredura de SLO: 100 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint             | Requests | Média     | p(95)     | Máximo    | Erros (5xx/timeout) | SLO      |
|----------------------|----------|-----------|-----------|-----------|---------------------|----------|
| GET /search/products | 1394     | 1883.8 ms | 2012.8 ms | 2037.5 ms | 0.00%               | LATÊNCIA |
