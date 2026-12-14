# Varredura de SLO: 50 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint     | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|--------------|----------|---------|---------|---------|---------------------|-------|
| POST /orders | 750      | 58.1 ms | 62.0 ms | 99.7 ms | 88.13%              | ERROS |
