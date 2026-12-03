import { e, link, empty } from './views.js?v=3';

const components = [
  ['official','Atualizações oficiais','Comunicados e notas de versão das equipes responsáveis.'],
  ['article','Matérias em português','Cobertura de tecnologia com links para a matéria completa.'],
  ['video','Vídeos em português','Comentários e demonstrações de criadores de tecnologia.']
];
const time = new Intl.DateTimeFormat('pt-BR',{
  dateStyle:'short', timeStyle:'short', timeZone:'America/Sao_Paulo'
});
const shortDate = new Intl.DateTimeFormat('pt-BR',{
  day:'numeric', month:'short', year:'numeric', timeZone:'UTC'
});
let filter = 'all';

function card(item) {
  const text = item.summary ? `<p>${e(item.summary)}</p>` : item.excerpt ?
    `<p class="news-excerpt" lang="${item.language==='en'?'en':'pt-BR'}"><span class="meta" lang="pt-BR">${item.language==='en'?'Trecho da fonte em inglês':'Trecho da fonte'} · </span>${e(item.excerpt)}</p>` : '';
  const label = item.type === 'video' ? 'Assistir no YouTube' :
    item.type === 'article' ? 'Ler matéria' : item.language === 'en' ? 'Abrir fonte oficial em inglês' : 'Abrir fonte oficial';
  return `<article class="panel course news-card">
    <div class="tools"><span class="tag">${e(item.brand)}</span></div>
    <h3>${e(item.title)}</h3><p class="meta">${e(item.source)} · ${shortDate.format(new Date(item.stamp))}</p>
    ${text}<p class="news-practice"><strong>Para estudar</strong> ${e(item.practice)}</p>
    <div class="tools">${link(label,item.url,'secondary')}</div>
  </article>`;
}
function group(title, description, items) {
  return `<section class="news-group"><h2>${title}</h2><p class="muted">${description}</p>
    ${items.length ? `<div class="card-grid">${items.map(card).join('')}</div>` :
      empty('Nenhum item recente deste tipo nas fontes consultadas.')}</section>`;
}
function display(root,data,historical) {
  const brands = [...new Set([...data.highlights,...data.items].map(item=>item.brand))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  if (filter!=='all' && !brands.includes(filter)) filter='all';
  const selected = name => filter===name ? ' selected' : '';
  const matches = item => filter==='all' || filter===item.brand;
  const highlights = data.highlights.filter(matches);
  const reconstructed = data.status==='reconstructed';
  const status = reconstructed ? '<p class="notice">Edição reconstituída parcialmente a partir dos destaques e links confirmados.</p>' : data.status==='ok' ? '' :
    `<p class="notice">${data.status==='unavailable'?'As fontes estão indisponíveis agora. Confira as datas dos itens disponíveis.':
      'Algumas fontes estão indisponíveis. Os itens disponíveis continuam abaixo.'}</p>`;
  root.innerHTML = `<div class="strip news-toolbar"><p class="meta">${reconstructed?'Referências recuperadas':`${historical?'Consulta registrada em':'Última consulta em'} ${time.format(new Date(data.checkedAt))} · ${data.available}/${data.total} fontes`}</p>
    <label>Assunto <select id="news-filter"><option value="all"${selected('all')}>Todos</option>
    ${brands.map(brand=>`<option value="${e(brand)}"${selected(brand)}>${e(brand)}</option>`).join('')}</select></label></div>
    ${status}${!historical && !data.archived ? '<p class="notice">A consulta de hoje ainda não foi salva no histórico.</p>' : ''}
    ${highlights.length ? group('Destaques para estudar','Resumos em português com uma sugestão de prática.',highlights) : ''}
    ${components.filter(([type])=>!reconstructed || data.items.some(item=>item.type===type)).map(([type,title,description])=>group(title,description,
      data.items.filter(item=>item.type===type&&matches(item)))).join('')}`;
  root.querySelector('select').onchange = event => {
    filter = event.currentTarget.value;
    display(root,data,historical);
    root.querySelector('select').focus();
  };
}
async function read(path) {
  const response = await fetch(path,{signal:AbortSignal.timeout(12000)});
  if (!response.ok) throw new Error(response.status===404?'Não há edição registrada para essa data.':'Consulta indisponível.');
  return response.json();
}

export function showNews(root) {
  if (!root) return;
  root.innerHTML = `<div class="panel" style="margin-bottom: 16px">
    <div class="panel-head"><div><h2>Histórico de edições</h2>
      <p class="meta" id="news-history-status" role="status">Procurando edições anteriores…</p></div>
      <label class="field">Edição <select id="news-edition"><option value="">Hoje</option></select></label>
    </div></div><div id="news-content"></div>`;
  const select = root.querySelector('#news-edition');
  const output = root.querySelector('#news-content');
  const status = root.querySelector('#news-history-status');
  let latestDay = '';
  let selection = 0;

  async function loadHistory() {
    try {
      const {days} = await read('/api/novidades/historico');
      const today = latestDay || new Intl.DateTimeFormat('sv-SE',{
        timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'
      }).format();
      const previous = days.filter(day=>day<today);
      const selected = select.value;
      select.replaceChildren(new Option('Hoje',''),...previous.map(day=>new Option(shortDate.format(new Date(day)),day)));
      if (previous.includes(selected)) select.value = selected;
      status.textContent = previous.length ?
        'Escolha uma data para ver os destaques, matérias e vídeos registrados naquele dia.' :
        'Ainda não há edições anteriores registradas.';
    } catch {
      status.textContent = 'Não foi possível consultar as edições anteriores. ';
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'quiet';
      retry.textContent = 'Tentar novamente';
      retry.onclick = loadHistory;
      status.append(retry);
    }
  }
  async function loadEdition(day) {
    const version = ++selection;
    output.innerHTML = '<p class="empty" role="status">Carregando edição…</p>';
    try {
      const data = await read('/api/novidades' + (day ? '?data=' + encodeURIComponent(day) : ''));
      if (version!==selection || !root.isConnected) return;
      if (!day) latestDay = data.day;
      const title = day ? `<h2 style="margin-bottom: 12px">Edição de ${shortDate.format(new Date(data.day))}</h2>` : '';
      output.innerHTML = title + '<div></div>';
      display(output.lastElementChild,data,!!day);
    } catch (error) {
      if (version!==selection || !root.isConnected) return;
      output.innerHTML = `<p class="notice" role="status">${e(error.message)}</p>
        <button type="button" class="secondary">Tentar novamente</button>`;
      output.querySelector('button').onclick = ()=>loadEdition(day);
    }
  }
  select.onchange = ()=>loadEdition(select.value);
  loadEdition('').then(()=>{if (root.isConnected) return loadHistory();});
}
