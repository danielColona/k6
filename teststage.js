import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  summaryTrendStats: ['avg', 'min', 'max', 'p(95)', 'p(99)'], //editar resultados
  stages: [
    { duration: '3s', target: 5 }, // ramp up
    { duration: '5s', target: 5 }, // stay at 
    { duration: '2s', target: 10 }, // ramp up
    { duration: '10s', target: 10 }, // stay at 
    { duration: '3s', target: 0 }, // ramp down 
  ],
  thresholds: {
    http_req_duration: [{
      thresholds: 'avg<=100', // 95% das requisições devem ser menores que 200ms (TREND)
      abortOnFail: true, // aborta o teste se a condição não for atendida
    }],
    http_req_duration: ['p(95)<200'], // 95% das requisições devem ser menores que 200ms (TREND)
    http_req_failed: ['rate<0.01'], // taxa de falhas deve ser menor que 1% (RATE)
    http_reqs: ['count>100'], // número total de requisições deve ser maior que 100 (COUNT)
    vus_max: ['value<20'], // número máximo de VUs deve ser menor que 20 (GAUGE)
  },
};

export default function() {
  let res = http.get('https://quickpizza.grafana.com');
  //let res2 = http.get('https://quickpizza.grafana.com');

  check(res, { 
    'status is 200': (r) => r.status === 200,
    'o tempo de resposta é menor que 220ms': (r) => r.timings.duration < 220
  });
  //console.log(`Body: ${res.body}`);
  sleep(0.5);
}
