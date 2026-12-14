# Varredura de SLO: 20 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint     | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|--------------|----------|---------|---------|---------|---------------------|-------|
| POST /orders | 203      | 55.0 ms | 62.7 ms | 70.3 ms | 85.71%              | ERROS |
