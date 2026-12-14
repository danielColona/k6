# Varredura de SLO: 5 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint     | Requests | Média   | p(95)   | Máximo  | Erros (5xx/timeout) | SLO   |
|--------------|----------|---------|---------|---------|---------------------|-------|
| POST /orders | 52       | 61.1 ms | 68.2 ms | 74.5 ms | 30.77%              | ERROS |
