export const START = '2026-11-30';
export const END = '2027-08-27';
export const DAY = 86400000;
export const date = (offset, from = START) => new Date(Date.parse(from) + offset * DAY).toISOString().slice(0, 10);
export const weekday = day => new Date(day).getUTCDay();
export const monday = day => date(-((weekday(day) + 6) % 7), day);
const calendarDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit'
});
export const today = (time = Date.now()) => calendarDate.format(time);
export const pretty = (day, options = { day: 'numeric', month: 'short' }) =>
  new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: 'UTC' }).format(new Date(day));
export const minutes = n => `${Math.floor(n / 60) ? Math.floor(n / 60) + ' h ' : ''}${n % 60 || n < 60 ? n % 60 + ' min' : ''}`.trim();
export const uid = () => crypto.randomUUID();

const alura = 'https://www.alura.com.br/';
const openai = 'https://developers.openai.com/api/docs/';
const claude = 'https://platform.claude.com/docs/en/';
const courseRows = [
  ['python','Python','Python: crie a sua primeira aplicação','Alura',alura+'curso-online-python-crie-sua-primeira-aplicacao',8,'Certificado Alura'],
  ['pyplus','Python','Python aplicado: Git, testes e dados','Alura · catálogo Python',alura+'cursos-online-back-end/python',16,'Conforme o curso escolhido'],
  ['sql','SQL','SQL: explorando consultas e manipulação de dados','Alura',alura+'curso-online-sqlite-aprendendo-construir-instrucoes-consultas',14,'Certificado Alura'],
  ['api','APIs','FastAPI e Python: autenticação, banco de dados e deploy','Alura',alura+'curso-online-api-rest-fastapi-bancodedados-python-web',8,'Certificado Alura'],
  ['web','Desenvolvimento web','HTML e CSS: ambiente, estrutura e estilo','Alura',alura+'curso-online-html-css-ambiente-estrutura-estilo',20,'Certificado Alura'],
  ['js','Desenvolvimento web','JavaScript: DOM, formulários e consumo de APIs','MDN · estudo guiado','https://developer.mozilla.org/pt-BR/docs/Learn_web_development',18,'Estudo guiado · sem certificado'],
  ['ml','Machine Learning','Machine Learning Crash Course','Google for Developers','https://developers.google.com/machine-learning/crash-course',24,'Formação aberta · credencial não prevista no plano'],
  ['eng','Engenharia de IA','RAG, avaliação e operação de aplicações','OpenAI · documentação',openai,30,'Estudo guiado · sem certificado'],
  ['gpt','GPT / OpenAI','GPT: da instrução à Responses API e avaliações','OpenAI · documentação',openai,24,'Estudo guiado · sem certificado'],
  ['claude','Claude / Anthropic','Claude: contexto, PDFs, ferramentas e MCP','Anthropic · documentação',claude,24,'Estudo guiado · sem certificado'],
  ['corp','IA empresarial','Microsoft 365 Copilot e fluxos empresariais','Microsoft Learn','https://learn.microsoft.com/training/browse/?terms=Microsoft%20365%20Copilot',12,'Verificar por módulo'],
  ['gem','IA empresarial','Gemini no Google Workspace','Google Workspace','https://workspace.google.com/solutions/ai/',6,'Estudo guiado · sem certificado'],
  ['ibm','IA empresarial','Getting Started with Generative AI','IBM SkillsBuild','https://skillsbuild.org/digital-credentials',3,'Credencial digital IBM'],
  ['en','Inglês','Inglês geral e técnico','Alura Língua','https://cursos.aluralingua.com.br/',97.5,'Verificar por curso e acesso'],
];

// One concrete goal per week. Rows inherit the preceding course until its phase changes.
const roadmap = [
  ['python','Ambiente, strings, variáveis e primeiro programa'],
  ['','Funções, listas, laços e tratamento de exceções'],
  ['pyplus','Git, commits, branches e README'],
  ['','CSV, dicionários e testes unitários'],
  ['','Pandas: limpeza e análise exploratória'],
  ['sql','Modelagem, SELECT e filtros'],
  ['','GROUP BY, JOIN e agregações'],
  ['','Subconsultas, índices e integridade'],
  ['api','HTTP, JSON, REST e primeiros endpoints'],
  ['','FastAPI: schemas, validação e CRUD'],
  ['','PostgreSQL, migrações, autenticação e testes'],
  ['','Logs, erros, paginação e publicação'],
  ['web','HTML semântico e CSS responsivo'],
  ['js','JavaScript: DOM, eventos e formulários'],
  ['','Fetch, estados vazios e tratamento de erros'],
  ['','Integrar frontend à API e revisar acessibilidade'],
  ['ml','Pré-requisitos, dados e regressão linear'],
  ['','Separação treino/teste e generalização'],
  ['','Classificação, limiares e métricas'],
  ['','Validação, desbalanceamento e baseline'],
  ['','Comparar modelos e relatar limitações'],
  ['eng','Embeddings, busca e preparação de documentos'],
  ['','Pipeline RAG e respostas com fontes'],
  ['','Avaliação de recuperação e qualidade'],
  ['','Observabilidade, custos e latência'],
  ['','Privacidade, permissões e aprovação humana'],
  ['','Validação de ferramentas e tratamento de falhas'],
  ['','Testes, regressões e implantação'],
  ['','Integração do assistente com a interface'],
  ['','Comparativo GPT × Claude em dados sintéticos'],
  ['','Automação empresarial com revisão humana'],
  ['','CardioIA: métrica e avaliação com dados sintéticos'],
  ['','Fory Life: validar um fluxo de ponta a ponta'],
  ['','AuraNexis: documentar uma automação reproduzível'],
  ['','Consolidar o portfólio: repositórios e demos'],
  ['','Escrever estudos de caso e READMEs em inglês'],
  ['','Testar demos e preparar apresentação técnica'],
  ['','Simular entrevista e fechar lacunas'],
  ['','Publicar evidências e definir o próximo ciclo'],
];
const aiTopics = [
  ['gpt','Instruções, exemplos e critérios de qualidade'],
  ['claude','Contexto, documentos e referências'],
  ['ibm','Conceitos de IA generativa e uso responsável'],
  ['corp','Copilot: síntese e permissões'],
  ['gpt','Responses API e saídas estruturadas'],
  ['claude','Messages API e saídas estruturadas'],
  ['gem','Gemini: documentos e planilhas de teste'],
  ['gpt','Chamada de ferramentas e validação'],
  ['claude','Uso de ferramentas e MCP com dados de teste'],
  ['corp','Automação, segurança e revisão humana'],
  ['gpt','Avaliação, custos e regressão'],
  ['claude','Avaliação de PDFs e comparação de modelos']
];
export const radarSources = [
  ['OpenAI · mudanças na API',openai+'changelog'],
  ['Anthropic · notas de versão',claude+'release-notes/overview'],
  ['Microsoft Learn · Copilot','https://learn.microsoft.com/en-us/copilot/microsoft-365/'],
  ['Google Workspace · atualizações','https://workspaceupdates.googleblog.com/']
];
export function seed(legacy = {}) {
  const projects = ['CardioIA','Fory Life','AuraNexis'].map((title, i) => ({
    id: 'p'+i, title, repo: '', demo: '', notes: '', items: []
  }));
  const courses = courseRows.map(([id, track, title, platform, link, hours, certificate]) =>
    ({id, track, title, platform, link, hours, certificate, progress: 0, earned: false, evidence: ''}));
  const tasks = [];
  let core;
  roadmap.forEach(([course, theme], week) => {
    core = course || core;
    for (let day = 0; day < 5; day++) {
      const when = date(week * 7 + day);
      function add(kind, title, length, courseId = '', note = '') {
        const slot = tasks.length;
        tasks.push({id: 's'+slot, date: when, kind, title, minutes: length, course: courseId,
          priority: ['Inglês','Revisão'].includes(kind) ? 3 : ['Aula','Projeto'].includes(kind) ? 1 : 2,
          order: slot, note, done: false, history: []});
      }
      if (day < 4) {
        const coreAction = ['Estudar fundamentos','Reproduzir o exemplo','Aprofundar com variações','Resolver um caso sem copiar'][day];
        const [ai, aiTheme] = aiTopics[(week * 2 + Math.floor(day / 2)) % aiTopics.length];
        add('Aula', theme, 90, core, coreAction + '. Registre um resultado que consiga reproduzir.');
        add('Laboratório', aiTheme, 45, ai, day % 2 ? 'Teste dois exemplos e compare o resultado.' : 'Leia o guia e escreva um teste simples.');
        add('Exercício', 'Aplicar o conteúdo do dia', 15, core, 'Refaça um exemplo sem consultar a solução e registre uma dúvida.');
      } else {
        const project = projects[Math.min(2, Math.floor(week / 13))].title;
        add('Projeto', project + ' · ' + theme, 120, '', 'Entregue algo demonstrável: um commit, uma métrica ou uma demo curta.');
        add('Revisão', 'Fechar a semana e planejar a próxima', 30, '', 'Revise as pendências e registre o próximo passo em Projetos.');
      }
      add('Inglês', ['Lição de inglês e vocabulário','Escuta e pronúncia','Leitura de documentação','Escrita técnica','Explicar a entrega em inglês'][day], 30, 'en');
    }
  });
  return {version: 2, tasks, courses, projects, sessions: [], timer: null, review: '', radar: [],
    legacy: {tasks: legacy.tasks || {}, reflection: legacy.reflection || ''},
    materials: (legacy.summaries || []).map(s => ({id: uid(), subject:'Sem disciplina', title:s.title, summary:s.text,
      essentials:'', exercises:'', review:'', file:null, filename:''}))};
}
