# Varredura de SLO: 20 iterações/s por 5s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint                      | Requests | Média   | p(95)    | Máximo   | Erros (5xx/timeout) | SLO   |
|-------------------------------|----------|---------|----------|----------|---------------------|-------|
| GET /status                   | 102      | 2.0 ms  | 2.9 ms   | 5.4 ms   | 0.00%               | ok    |
| GET /auth/me                  | 101      | 2.1 ms  | 3.8 ms   | 7.7 ms   | 0.00%               | ok    |
| GET /users/me                 | 101      | 2.0 ms  | 3.6 ms   | 4.2 ms   | 0.00%               | ok    |
| PATCH /users/me               | 100      | 3.3 ms  | 4.5 ms   | 9.0 ms   | 0.00%               | ok    |
| GET /categories               | 101      | 2.0 ms  | 2.8 ms   | 3.9 ms   | 0.00%               | ok    |
| GET /categories/:id           | 101      | 1.7 ms  | 2.6 ms   | 8.3 ms   | 0.00%               | ok    |
| POST /categories              | 101      | 2.5 ms  | 4.7 ms   | 5.2 ms   | 0.00%               | ok    |
| GET /products/:id             | 101      | 3.1 ms  | 4.9 ms   | 6.3 ms   | 0.00%               | ok    |
| GET /products/:id/stock       | 101      | 3.3 ms  | 5.2 ms   | 6.3 ms   | 0.00%               | ok    |
| PATCH /products/:id           | 101      | 5.1 ms  | 6.8 ms   | 14.3 ms  | 0.00%               | ok    |
| POST /products                | 222      | 3.0 ms  | 4.2 ms   | 6.4 ms   | 0.00%               | ok    |
| DELETE /products/:id          | 121      | 2.4 ms  | 5.1 ms   | 6.6 ms   | 0.00%               | ok    |
| GET /products                 | 101      | 56.5 ms | 64.7 ms  | 67.0 ms  | 0.00%               | ok    |
| GET /search/products          | 100      | 56.6 ms | 64.5 ms  | 75.6 ms  | 0.00%               | ok    |
| GET /cart                     | 100      | 2.8 ms  | 3.8 ms   | 8.4 ms   | 0.00%               | ok    |
| DELETE /cart                  | 100      | 2.0 ms  | 3.1 ms   | 6.3 ms   | 0.00%               | ok    |
| POST /cart/items              | 404      | 2.7 ms  | 4.1 ms   | 33.2 ms  | 0.25%               | ok    |
| PATCH /cart/items/:productId  | 100      | 2.9 ms  | 5.7 ms   | 6.3 ms   | 0.00%               | ok    |
| DELETE /cart/items/:productId | 101      | 1.8 ms  | 2.6 ms   | 3.3 ms   | 0.00%               | ok    |
| GET /orders                   | 101      | 54.7 ms | 61.8 ms  | 70.3 ms  | 0.00%               | ok    |
| GET /orders/:id               | 101      | 2.1 ms  | 3.3 ms   | 31.6 ms  | 0.00%               | ok    |
| PATCH /orders/:id/status      | 101      | 3.0 ms  | 4.7 ms   | 6.3 ms   | 0.00%               | ok    |
| POST /orders                  | 103      | 56.0 ms | 66.9 ms  | 75.5 ms  | 85.44%              | ERROS |
| POST /auth/login              | 202      | 58.3 ms | 154.1 ms | 298.0 ms | 0.00%               | ok    |
| POST /auth/register           | 201      | 41.1 ms | 87.6 ms  | 363.9 ms | 0.50%               | ok    |
