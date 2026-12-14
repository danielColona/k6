# Varredura de SLO: 100 iterações/s por 15s em cada endpoint

SLO: latência média até 400 ms e até 1.00% de erros da aplicação

| Endpoint                      | Requests | Média     | p(95)      | Máximo     | Erros (5xx/timeout) | SLO              |
|-------------------------------|----------|-----------|------------|------------|---------------------|------------------|
| GET /status                   | 1501     | 2.0 ms    | 2.6 ms     | 5.0 ms     | 0.00%               | ok               |
| GET /categories               | 1500     | 1.9 ms    | 2.5 ms     | 6.8 ms     | 0.00%               | ok               |
| GET /categories/:id           | 1500     | 1.8 ms    | 2.4 ms     | 25.1 ms    | 0.00%               | ok               |
| GET /products                 | 1463     | 1062.9 ms | 2504.2 ms  | 2518.6 ms  | 0.00%               | LATÊNCIA         |
| GET /search/products          | 1395     | 1881.0 ms | 2012.6 ms  | 2024.3 ms  | 0.00%               | LATÊNCIA         |
| GET /products/:id             | 1501     | 2.8 ms    | 3.7 ms     | 14.9 ms    | 0.00%               | ok               |
| GET /products/:id/stock       | 1501     | 2.9 ms    | 3.6 ms     | 10.9 ms    | 0.00%               | ok               |
| GET /auth/me                  | 1501     | 2.6 ms    | 3.6 ms     | 6.9 ms     | 0.00%               | ok               |
| GET /users/me                 | 1501     | 2.2 ms    | 3.3 ms     | 10.4 ms    | 0.00%               | ok               |
| GET /cart                     | 1501     | 2.3 ms    | 3.0 ms     | 8.8 ms     | 0.00%               | ok               |
| GET /orders                   | 1500     | 54.1 ms   | 62.4 ms    | 65.7 ms    | 29.27%              | ERROS            |
| GET /orders/:id               | 1500     | 2.5 ms    | 3.0 ms     | 9.0 ms     | 0.00%               | ok               |
| PATCH /users/me               | 1500     | 2.6 ms    | 3.8 ms     | 27.5 ms    | 0.00%               | ok               |
| PATCH /orders/:id/status      | 1501     | 2.5 ms    | 4.0 ms     | 33.2 ms    | 0.00%               | ok               |
| PATCH /products/:id           | 1501     | 3.1 ms    | 5.4 ms     | 13.7 ms    | 0.00%               | ok               |
| POST /categories              | 1501     | 2.5 ms    | 3.8 ms     | 28.1 ms    | 0.00%               | ok               |
| POST /products                | 1500     | 3.0 ms    | 4.3 ms     | 92.6 ms    | 0.00%               | ok               |
| DELETE /products/:id          | 1500     | 2.6 ms    | 4.9 ms     | 10.4 ms    | 0.00%               | ok               |
| POST /cart/items              | 1500     | 2.7 ms    | 4.0 ms     | 19.9 ms    | 0.00%               | ok               |
| PATCH /cart/items/:productId  | 1501     | 2.7 ms    | 4.4 ms     | 13.1 ms    | 0.00%               | ok               |
| DELETE /cart/items/:productId | 1500     | 1.5 ms    | 2.5 ms     | 4.7 ms     | 0.00%               | ok               |
| DELETE /cart                  | 1501     | 1.9 ms    | 2.9 ms     | 5.3 ms     | 0.00%               | ok               |
| POST /orders                  | 1501     | 54.1 ms   | 60.4 ms    | 90.1 ms    | 88.74%              | ERROS            |
| POST /auth/login              | 537      | 8872.2 ms | 14999.9 ms | 15009.2 ms | 23.65%              | LATÊNCIA + ERROS |
| POST /auth/register           | 614      | 8574.7 ms | 14999.8 ms | 15000.6 ms | 23.29%              | LATÊNCIA + ERROS |
