# Varredura de SLO: 50 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint    | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|-------------|----------|---------|---------|---------|---------------------|-------|
| GET /orders | 751      | 59.2 ms | 63.7 ms | 85.2 ms | 13.85%              | ERROS |
