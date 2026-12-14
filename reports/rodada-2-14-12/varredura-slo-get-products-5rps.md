# Varredura de SLO: 5 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint      | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO |
|---------------|----------|---------|---------|---------|---------------------|-----|
| GET /products | 76       | 60.0 ms | 67.3 ms | 69.7 ms | 0.00%               | ok  |
