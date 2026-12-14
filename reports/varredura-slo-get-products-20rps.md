# Varredura de SLO: 20 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint      | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO |
|---------------|----------|---------|---------|---------|---------------------|-----|
| GET /products | 201      | 55.6 ms | 65.7 ms | 96.0 ms | 0.00%               | ok  |
