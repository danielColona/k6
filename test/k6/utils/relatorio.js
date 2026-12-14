import { SCAN_DURATION, SCAN_ONLY, SCAN_RPS } from '../config/ambiente.js';
import { SLO_LATENCIA_MEDIA_MS, SLO_TAXA_ERRO } from '../config/slo.js';

const ms = (valor) => `${valor.toFixed(1)} ms`;
const pct = (valor) => `${(valor * 100).toFixed(2)}%`;

// Monta uma linha por endpoint comparando o resultado com o SLO
function apurar(data, endpoints, filtro) {
  return endpoints.map((endpoint) => {
    const duracao = data.metrics[`http_req_duration${filtro(endpoint)}`].values;
    const erros = data.metrics[`erros_aplicacao${filtro(endpoint)}`].values;

    const violacoes = [];
    if (duracao.avg > SLO_LATENCIA_MEDIA_MS) violacoes.push('LATÊNCIA');
    if (erros.rate > SLO_TAXA_ERRO) violacoes.push('ERROS');

    let situacao = violacoes.length ? violacoes.join(' + ') : 'ok';
    if (duracao.count === 0) situacao = 'SEM DADOS';

    return [
      endpoint,
      String(duracao.count),
      ms(duracao.avg),
      ms(duracao['p(95)']),
      ms(duracao.max),
      pct(erros.rate),
      situacao,
    ];
  });
}

// Usado no handleSummary(): tabela no terminal e arquivo markdown em reports/
// "filtro" é o mesmo usado nos thresholds, para que relatório e thresholds olhem as mesmas requests
export function gerarRelatorioSlo(data, endpoints, filtro) {
  const cabecalho = ['Endpoint', 'Requests', 'Média', 'p(95)', 'Máximo', 'Erros (5xx/timeout)', 'SLO'];
  const linhas = apurar(data, endpoints, filtro);

  const larguras = cabecalho.map((titulo, i) => Math.max(titulo.length, ...linhas.map((l) => l[i].length)));
  const formatar = (colunas) => `| ${colunas.map((c, i) => c.padEnd(larguras[i])).join(' | ')} |`;

  const tabela = [
    formatar(cabecalho),
    `|${larguras.map((l) => '-'.repeat(l + 2)).join('|')}|`,
    ...linhas.map(formatar),
  ].join('\n');

  const titulo = `Varredura de SLO: ${SCAN_RPS} iterações/s por ${SCAN_DURATION}s em cada endpoint`;
  const slo = `SLO: latência média até ${SLO_LATENCIA_MEDIA_MS} ms e até ${pct(SLO_TAXA_ERRO)} de erros da aplicação`;

  // Com SCAN_ONLY o nome do endpoint entra no arquivo, para não sobrescrever a varredura completa
  const sufixo = SCAN_ONLY ? `-${SCAN_ONLY.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}` : '';

  return {
    stdout: `\n${titulo}\n${slo}\n\n${tabela}\n\n`,
    [`reports/varredura-slo${sufixo}-${SCAN_RPS}rps.md`]: `# ${titulo}\n\n${slo}\n\n${tabela}\n`,
  };
}
