# Varredura de SLO: 100 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint    | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|-------------|----------|---------|---------|---------|---------------------|-------|
| GET /orders | 1001     | 54.3 ms | 61.3 ms | 79.8 ms | 32.87%              | ERROS |
