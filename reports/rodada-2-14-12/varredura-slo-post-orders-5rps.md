# Varredura de SLO: 5 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint     | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|--------------|----------|---------|---------|---------|---------------------|-------|
| POST /orders | 75       | 60.5 ms | 68.9 ms | 71.4 ms | 21.33%              | ERROS |
