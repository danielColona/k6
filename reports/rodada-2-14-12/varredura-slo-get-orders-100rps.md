# Varredura de SLO: 100 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint    | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|-------------|----------|---------|---------|---------|---------------------|-------|
| GET /orders | 1501     | 54.1 ms | 61.1 ms | 78.4 ms | 34.44%              | ERROS |
