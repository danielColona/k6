# Varredura de SLO: 20 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint                      | Requests | Média   | p(95)    | Máximo   | Erros (5xx/timeout) | SLO   |
|-------------------------------|----------|---------|----------|----------|---------------------|-------|
| GET /status                   | 300      | 2.1 ms  | 3.1 ms   | 4.4 ms   | 0.00%               | ok    |
| GET /categories               | 301      | 2.2 ms  | 2.9 ms   | 4.5 ms   | 0.00%               | ok    |
| GET /categories/:id           | 300      | 1.9 ms  | 2.9 ms   | 6.1 ms   | 0.00%               | ok    |
| GET /products                 | 301      | 54.7 ms | 64.2 ms  | 72.4 ms  | 0.00%               | ok    |
| GET /search/products          | 301      | 54.8 ms | 62.6 ms  | 70.2 ms  | 0.00%               | ok    |
| GET /products/:id             | 301      | 2.4 ms  | 3.9 ms   | 7.1 ms   | 0.00%               | ok    |
| GET /products/:id/stock       | 301      | 2.6 ms  | 3.7 ms   | 4.4 ms   | 0.00%               | ok    |
| GET /auth/me                  | 301      | 3.0 ms  | 3.8 ms   | 9.2 ms   | 0.00%               | ok    |
| GET /users/me                 | 301      | 2.8 ms  | 3.6 ms   | 6.6 ms   | 0.00%               | ok    |
| GET /cart                     | 301      | 2.6 ms  | 4.0 ms   | 6.8 ms   | 0.00%               | ok    |
| GET /orders                   | 300      | 54.2 ms | 60.3 ms  | 69.0 ms  | 0.00%               | ok    |
| GET /orders/:id               | 301      | 2.6 ms  | 3.6 ms   | 8.5 ms   | 0.00%               | ok    |
| PATCH /users/me               | 301      | 3.4 ms  | 4.3 ms   | 65.4 ms  | 0.00%               | ok    |
| PATCH /orders/:id/status      | 301      | 2.9 ms  | 4.2 ms   | 11.3 ms  | 0.00%               | ok    |
| PATCH /products/:id           | 300      | 4.3 ms  | 5.4 ms   | 17.6 ms  | 0.00%               | ok    |
| POST /categories              | 301      | 2.8 ms  | 3.9 ms   | 4.2 ms   | 0.00%               | ok    |
| POST /products                | 301      | 2.9 ms  | 4.2 ms   | 7.0 ms   | 0.00%               | ok    |
| DELETE /products/:id          | 300      | 2.7 ms  | 4.4 ms   | 12.4 ms  | 0.00%               | ok    |
| POST /cart/items              | 301      | 3.4 ms  | 4.3 ms   | 32.2 ms  | 0.00%               | ok    |
| PATCH /cart/items/:productId  | 301      | 3.5 ms  | 4.5 ms   | 5.9 ms   | 0.00%               | ok    |
| DELETE /cart/items/:productId | 301      | 1.6 ms  | 2.5 ms   | 4.0 ms   | 0.00%               | ok    |
| DELETE /cart                  | 301      | 2.2 ms  | 3.1 ms   | 5.0 ms   | 0.00%               | ok    |
| POST /orders                  | 301      | 54.8 ms | 63.9 ms  | 69.7 ms  | 89.37%              | ERROS |
| POST /auth/login              | 301      | 42.2 ms | 70.4 ms  | 195.7 ms | 0.00%               | ok    |
| POST /auth/register           | 301      | 99.4 ms | 259.0 ms | 361.8 ms | 0.00%               | ok    |
