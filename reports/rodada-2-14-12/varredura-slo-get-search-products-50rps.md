# Varredura de SLO: 50 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint             | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO |
|----------------------|----------|---------|---------|---------|---------------------|-----|
| GET /search/products | 751      | 59.3 ms | 63.3 ms | 64.4 ms | 0.00%               | ok  |
