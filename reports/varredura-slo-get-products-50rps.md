# Varredura de SLO: 50 iterações/s por 10s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint      | Requests | Média    | p(95)    | Máximo   | Erros (5xx/timeout) | SLO |
|---------------|----------|----------|----------|----------|---------------------|-----|
| GET /products | 501      | 204.2 ms | 216.2 ms | 226.7 ms | 0.00%               | ok  |
