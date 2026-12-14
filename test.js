import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  summaryTrendStats: ['avg', 'min', 'max', 'p(95)', 'p(99)'], //editar resultados
  vus: 10,
  duration: '10s', //pode ser substituido por iterations
  //iterations: 100
};

export default function() {
  let res = http.get('https://quickpizza.grafana.com');
  //let res2 = http.get('https://quickpizza.grafana.com');

  check(res, { 
    'status is 200': (r) => r.status === 200,
    'o tempo de resposta é menor que 220ms': (r) => r.timings.duration < 220
  });
  console.log(`Body: ${res.body}`);
  //check(res2, { 
    //'status is 200': (r) => res2.status === 200,
    //'o tempo de resposta é menor que 220ms': (r) => res2.timings.duration < 220
  //});

  sleep(0.5);
}
