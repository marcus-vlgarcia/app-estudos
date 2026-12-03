import { today, date, weekday, monday, pretty, minutes, START, END, radarSources } from './plan.js?v=2';

export const e = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
export const btn = (label, action, id = '', style = 'secondary') =>
  `<button type="button" class="${style}" data-action="${action}" data-id="${e(id)}">${e(label)}</button>`;
export function link(label, value, style = 'quiet') {
  try {
    const url = new URL(value);
    if (['http:', 'https:'].includes(url.protocol)) {
      return `<a class="${style}" href="${e(url.href)}" target="_blank" rel="noopener noreferrer">${e(label)}</a>`;
    }
  } catch {}
  return '';
}
export const empty = message => `<p class="empty">${e(message)}</p>`;
export const options = (rows, selected) => rows.map(([value,label]) =>
  `<option value="${e(value)}" ${value === selected ? 'selected' : ''}>${e(label)}</option>`).join('');
const head = (title, subtitle, controls = '', eyebrow = '') =>
  `<div class="intro"><div>${eyebrow ? `<div class="eyebrow">${e(eyebrow)}</div>` : ''}<h1>${title}</h1><p>${e(subtitle)}</p></div>${controls}</div>`;
const tag = (text, style = '') => `<span class="tag ${style}">${e(text)}</span>`;
const notes = value => value ? `<p class="notes">${e(value)}</p>` : '';
const match = (query, ...values) => values.some(v =>
  normalize(v).includes(normalize(query)));
const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
export const ordered = tasks => tasks.toSorted((a,b) => +a.done - +b.done || a.priority - b.priority || a.order - b.order);
export const liveParts = (timer, now) => timer ? [
  ...timer.parts, ...(timer.started !== null && now > timer.started ? [{start:timer.started,end:now}] : [])
] : [];
export const totalMs = parts => parts.reduce((sum, item) => sum + item.end - item.start,0);
export function clock(ms) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2,'0')).join(':');
}
export function progress(state, now) {
  const day = today(now);
  const start = Date.parse(day + 'T00:00:00-03:00');
  const week = Date.parse(monday(day) + 'T00:00:00-03:00');
  const parts = [...state.sessions.flatMap(session => session.parts), ...liveParts(state.timer,now)];
  const overlap = (from, to) => Math.floor(parts.reduce((sum, part) =>
    sum + Math.max(0,Math.min(part.end, to) - Math.max(part.start, from)), 0) / 60000);
  return [overlap(start,start + 86400000), overlap(week,week + 7 * 86400000)];
}
function metric(title, n, goal, id) {
  return `<section class="panel metric"><h2 class="meta">${title}</h2><strong><span id="${id}">${minutes(n)}</span> <small>/ ${minutes(goal)}</small></strong><progress id="${id}-bar" aria-label="${title}" value="${Math.min(n,goal)}" max="${goal}"></progress></section>`;
}
function taskCard(task, state) {
  const course = state.courses.find(item => item.id === task.course);
  return `<article class="task ${task.done ? 'done' : ''}">
    <input type="checkbox" data-toggle="task" data-id="${e(task.id)}" ${task.done ? 'checked' : ''} aria-label="Concluir ${e(task.title)}">
    <div><div class="tools">${tag(task.kind)}<span class="meta">${minutes(task.minutes)} · Prioridade ${task.priority}</span></div>
    <h3>${e(task.title)}</h3>${task.note ? `<p class="meta">${e(task.note)}</p>` : ''}
    ${course ? `<p class="meta">${e(course.platform)} · ${e(course.title)}</p>` : ''}
    <div class="tools">${!task.done ? btn('Iniciar','start',task.id,'quiet') : ''}${course ? link('Abrir material',course.link) : ''}${btn('Editar','task',task.id,'quiet')}</div></div>
  </article>`;
}
function dayView(state) {
  const day = today(), tasks = ordered(state.tasks.filter(item => item.date === day));
  const next = tasks.find(item => !item.done);
  const overdue = state.tasks.filter(item => item.date < day && !item.done).length;
  const active = state.timer;
  const [daily, weekly] = progress(state,Date.now());
  const latest = state.sessions.toSorted((a,b) => b.finished - a.finished).slice(0,4);
  return head('Meu dia', 'Seu plano de estudo além da FIAP.', btn('Nova atividade','task-new',day,'primary'),
    pretty(day,{ weekday:'long', day:'numeric', month:'long' }))
    + `<div class="metrics">${metric('Estudo hoje',daily,180,'daily')}${metric('Estudo nesta semana',weekly,900,'weekly')}</div>
    <div class="day-layout"><section class="panel"><div class="panel-head"><h2>Atividades de hoje</h2><span class="meta">${tasks.filter(t=>t.done).length}/${tasks.length} concluídas</span></div>
      ${tasks.length ? tasks.map(t=>taskCard(t,state)).join('') : empty('Nenhuma atividade para hoje. Consulte o cronograma ou adicione uma atividade.')}
      ${overdue ? `<div class="row"><span class="meta">${overdue} pendência(s) de dias anteriores</span>${btn('Ver atrasadas','overdue','','quiet')}</div>` : ''}
    </section><aside class="stack">
      <section class="panel timer"><h2>Sessão de estudo</h2><strong id="timer-display">${clock(totalMs(liveParts(active,Date.now())))}</strong>
      <p class="meta">${active ? `${active.started === null ? 'Pausada' : 'Em andamento'} · ${e(active.title)}` : next ? 'A seguir · ' + e(next.title) : 'Pronto para uma sessão livre.'}</p>
      <div class="tools">${active ? btn(active.started === null ? 'Retomar' : 'Pausar','pause','','primary') + btn('Finalizar','finish')
        + (active.task && !state.tasks.find(t=>t.id===active.task)?.done ? btn('Finalizar e concluir atividade','finish-task') : '') :
        btn('Iniciar sessão','start',next?.id || '','primary') + (next ? btn('Sessão livre','start') : '')}</div></section>
      <section class="panel"><div class="panel-head"><h2>Sessões recentes</h2></div>
      ${latest.length ? latest.map(s => `<div class="row"><span class="wrap">${e(s.title)}</span><span class="meta">${pretty(today(s.finished))} · ${clock(totalMs(s.parts))}</span></div>`).join('') : empty('As sessões finalizadas aparecem aqui.')}</section>
    </aside></div>`;
}
function agenda(state, ui) {
  const anchor = ui.anchor;
  const first = ui.view === 'Mês' ? anchor.slice(0,7)+'-01' : ui.view === 'Semana' ? monday(anchor) : anchor;
  const length = ui.view === 'Mês' ? new Date(Date.UTC(+anchor.slice(0,4),+anchor.slice(5,7),0)).getUTCDate() : ui.view === 'Semana' ? 7 : 1;
  const days = Array.from({length},(_,i)=>date(i,first)).filter(d=>![0,6].includes(weekday(d)));
  const all = state.tasks.filter(t=>days.includes(t.date));
  const filtered = all.filter(t=> ui.status === 'Todas' || (ui.status === 'Concluídas' ? t.done : !t.done));
  const range = ui.view === 'Mês' ? pretty(first,{month:'long',year:'numeric'}) :
    ui.view === 'Dia' ? pretty(first,{weekday:'long',day:'numeric',month:'long',year:'numeric'}) :
      pretty(first) + ' a ' + pretty(date(4,first),{day:'numeric',month:'short',year:'numeric'});
  const blocks = days.map((d,i) => {
    const tasks = ordered(filtered.filter(t=>t.date===d));
    const weekStart = ui.view === 'Mês' && (i === 0 || weekday(d) === 1);
    return `${weekStart ? `<div class="weeklabel">Semana de ${pretty(monday(d))}</div>` : ''}
      <section class="panel cal-day ${d===today()?'is-today':''}" data-date="${d}">
      <div class="panel-head"><h3>${pretty(d,{weekday:'short',day:'numeric'})}</h3>${btn('+','task-new',d,'quiet')}</div>
      <p class="meta">${minutes(all.filter(t=>t.date===d).reduce((sum,t)=>sum+t.minutes,0))} planejados</p>
      ${tasks.map(t=>ui.view === 'Dia' ? taskCard(t,state) :
        `<button type="button" class="cal-task ${t.done?'done':''}" draggable="${!t.done}" data-action="task" data-id="${e(t.id)}">${t.done?'✓ ':''}${e(t.title)}<br><small>${minutes(t.minutes)} · ${e(t.kind)}</small></button>`).join('')}
      ${tasks.length ? '' : '<p class="meta">Sem atividades neste filtro.</p>'}</section>`;
  }).join('');
  return head('Cronograma', `Plano de ${pretty(START)} até ${pretty(END,{day:'numeric',month:'long',year:'numeric'})}. Meta de 3 h por dia útil.`,
    `<div class="tools">${btn('Reorganizar atrasadas','overdue')}${btn('Nova atividade','task-new',anchor,'primary')}</div>`)
    + `<div class="strip">${btn('Anterior','period','-1')}${btn('Hoje','period','0')}${btn('Próximo','period','1')}
      <label>Data <input type="date" id="anchor" value="${anchor}"></label>
      <label>Visão <select id="view">${options(['Dia','Semana','Mês'].map(v=>[v,v]),ui.view)}</select></label>
      <label>Status <select id="filter-status">${options(['Todas','Pendentes','Concluídas'].map(v=>[v,v]),ui.status)}</select></label></div>
    <div class="panel-head"><h2>${range}</h2><p class="meta">${minutes(all.reduce((sum,t)=>sum+t.minutes,0))} planejados${ui.view==='Semana'?' / 15 h':''}</p></div>
    ${ui.view !== 'Dia' ? '<p class="meta" style="margin-bottom:10px">Arraste uma atividade para outro dia ou abra para editar a data.</p>' : ''}
    ${days.length ? `<div class="calendar ${ui.view==='Dia'?'day':''}">${blocks}</div>` : empty('O plano reserva sábado e domingo para descanso e faculdade.')}`;
}
function courseCard(c, state) {
  const tasks = state.tasks.filter(t=>t.course===c.id);
  return `<article class="panel course">${tag(c.track)}<h3>${e(c.title)}</h3>
    <p class="meta">${e(c.platform)} · ${e(c.hours)} h estimadas</p><p class="meta">${e(c.certificate)}</p>
    <progress max="100" value="${c.progress}" aria-label="Progresso do curso"></progress>
    <p class="meta">${c.progress}% no curso · ${tasks.filter(t=>t.done).length}/${tasks.length} atividades do plano</p>
    ${c.earned ? tag('Certificado registrado','good') : ''}${c.earned ? link('Ver comprovante', c.evidence) : ''}
    <div class="tools">${link('Abrir curso',c.link)}${btn('Editar progresso','course',c.id)}</div></article>`;
}
function courses(state,ui) {
  const tracks = [...new Set(state.courses.map(c=>c.track))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  const list = state.courses.filter(c=>(!ui.track || ui.track===c.track) && (!ui.earned || c.earned));
  return head('Trilhas e cursos','Progresso do curso e atividades planejadas podem ser acompanhados separadamente.',btn('Novo curso','course','','primary'))
    + `<div class="strip"><label>Trilha <select id="track">${options([['','Todas'],...tracks.map(t=>[t,t])],ui.track)}</select></label>
      <label> <input type="checkbox" id="earned" ${ui.earned?'checked':''}> Certificados registrados</label></div>
      ${list.length ? `<div class="card-grid">${list.map(c=>courseCard(c,state)).join('')}</div>` : empty('Nenhum curso encontrado neste filtro.')}`;
}
function fiap(state,ui) {
  const subjects = [...new Set(state.materials.map(m=>m.subject))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
  return head('Faculdade FIAP','Disciplinas, PDFs e anotações da faculdade.',btn('Adicionar material','material','','primary'))
    + '<p class="notice">Os PDFs ficam neste dispositivo. Os resumos são preenchidos manualmente.</p>'
    + `<div class="strip"><label>Disciplina <select id="subject">${options([['','Todas'],...subjects.map(t=>[t,t])],ui.subject)}</select></label></div>`
    + (subjects.length ? `<div class="stack">${subjects.filter(s=>!ui.subject || s===ui.subject).map(s=>`<section><div class="panel-head"><h2>${e(s)}</h2></div><div class="card-grid">${state.materials.filter(m=>m.subject===s).map(materialCard).join('')}</div></section>`).join('')}</div>` : empty('Adicione um PDF ou crie uma anotação para começar.'));
}
function materialCard(m) {
  const sections = [['Resumo',m.summary],['Essencial',m.essentials],['Exercícios',m.exercises],['Revisão',m.review]];
  return `<article class="panel course"><h3>${e(m.title)}</h3>${m.file ? `<p class="meta wrap">${e(m.filename)}</p>` : ''}
    ${sections.map(([label,value])=>value ? `<details><summary>${label}</summary>${notes(value)}</details>` : '').join('')}
    <div class="tools">${m.file ? btn('Abrir PDF','pdf',m.id,'quiet') : ''}${btn('Editar','material',m.id)}</div></article>`;
}
function projectCard(p) {
  return `<article class="panel course"><h2>${e(p.title)}</h2>
    <div class="tools">${link('GitHub',p.repo)}${link('Demo',p.demo)}${btn('Editar projeto','project',p.id)}</div>
    ${p.notes ? `<details><summary>Aprendizados</summary>${notes(p.notes)}</details>` : ''}
    <div class="row"><h3>Tarefas e marcos</h3>${btn('Adicionar','project-item',p.id,'quiet')}</div>
    ${p.items.length ? p.items.map(i=>`<div class="row"><label class="check-field"><input type="checkbox" data-toggle="item" data-id="${e(p.id)}" data-item="${e(i.id)}" ${i.done?'checked':''}><span>${e(i.title)} <small>${e(i.kind)}${i.date?' · '+pretty(i.date):''}</small></span></label>${btn('Editar','project-item',p.id+'|'+i.id,'quiet')}</div>`).join('') : empty('Nenhuma tarefa ou marco cadastrado.')}</article>`;
}
function projects(state) {
  return head('Projetos','Acompanhe tarefas, marcos, repositórios e aprendizados.',btn('Novo projeto','project','','primary'))
    + (state.projects.length ? `<div class="card-grid">${state.projects.map(projectCard).join('')}</div>` : empty('Adicione um projeto para começar.'));
}
function radarCard(r) {
  return `<article class="panel course">${tag(r.relevance, r.relevance==='Aplicável'?'good':'warn')}<h3>${e(r.title)}</h3>
    <p class="meta">${e(r.category)} · ${r.checked ? 'Verificado em ' + pretty(r.checked) : 'Verificação manual pendente'}</p>
    ${notes(r.note)}<div class="tools">${link('Abrir fonte',r.link)}${btn('Editar','radar-entry',r.id)}${btn('Marcar verificação','verify',r.id,'quiet')}</div></article>`;
}
function radar(state) {
  const now = today();
  return head('Radar de IA','Avalie novidades e registre o impacto sobre a trilha.',
    `<div class="tools"><a class="secondary" href="#novidades">Ver notícias e vídeos</a>${btn('Registrar novidade','radar-entry','','primary')}</div>`)
    + `<section class="panel" style="margin-bottom:14px"><div class="panel-head"><div><h2>Revisão mensal</h2><p class="meta">${state.review ? 'Última revisão em '+pretty(state.review,{day:'numeric',month:'long',year:'numeric'}) : 'Nenhuma revisão registrada'} · ${state.review.slice(0,7) === now.slice(0,7) ? 'Em dia neste mês' : 'Pendente neste mês'}</p></div>${btn('Registrar revisão de hoje','review')}</div>
      <p>Consulte as fontes oficiais. Marque como aplicável se a mudança resolver um problema do seu plano ou portfólio. Use “Para observar” quando faltar evidência e “Tendência passageira” quando não houver aplicação.</p>
      <div class="tools">${radarSources.map(([label,url])=>link(label,url)).join('')}</div>
      <p class="meta">Verificação manual. As fontes não são consultadas automaticamente.</p></section>
    <section class="panel" style="margin-bottom:14px"><h2>Sugestões para investigar</h2>
      <div class="rows">
        <div class="row"><span>GPT · testar saídas estruturadas para reduzir correções manuais.</span>${link('Guia', 'https://developers.openai.com/api/docs/guides/structured-outputs')}</div>
        <div class="row"><span>Claude · comparar resumos de documentos com referências às páginas.</span>${link('Guia','https://platform.claude.com/docs/en/build-with-claude/pdf-support')}</div>
        <div class="row"><span>Copilot e Gemini · comparar o mesmo fluxo de trabalho com dados de exemplo.</span>${link('Microsoft Learn',radarSources[2][1])}${link('Google Workspace','https://workspace.google.com/solutions/ai/')}</div>
      </div></section>
    ${state.radar.length ? `<div class="card-grid">${state.radar.map(radarCard).join('')}</div>` : empty('Nenhuma novidade registrada. Use as fontes oficiais para iniciar a próxima revisão.')}`;
}
function dataView(state) {
  const checked = Object.values(state.legacy.tasks).filter(x=>x===true).length;
  return head('Dados e backup','O painel guarda o progresso, as sessões e os PDFs neste navegador.')
    + `<div class="stack"><section class="panel"><div class="panel-head"><h2>Transferir dados</h2></div><p>Exporte antes de trocar de navegador ou limpar os dados. A importação de um backup atual substitui os dados deste dispositivo após sua confirmação.</p>
    <div class="tools" style="margin-top:12px">${btn('Exportar backup','export','','primary')}${btn('Importar backup','import')}</div></section>
    ${checked || state.legacy.reflection ? `<section class="panel"><h2>Histórico da versão anterior</h2><p class="meta">${checked} marcação(ões) no checklist antigo.</p>${notes(state.legacy.reflection)}</section>` : ''}</div>`;
}
function search(state,query) {
  const tasks = state.tasks.filter(t=>match(query,t.title,t.kind,t.note)).sort((a,b)=>+a.done-+b.done || a.date.localeCompare(b.date));
  const found = [
    ...state.courses.filter(c=>match(query,c.title,c.track,c.platform)).map(c=>courseCard(c,state)),
    ...state.materials.filter(m=>match(query,m.title,m.subject,m.summary,m.essentials,m.exercises,m.review)).map(materialCard),
    ...state.projects.filter(p=>match(query,p.title,p.notes,...p.items.map(i=>i.title))).map(projectCard),
    ...state.radar.filter(r=>match(query,r.title,r.note,r.category)).map(radarCard)
  ];
  return head('Pesquisa', query ? `Resultados para “${query}”` : 'Pesquise atividades, cursos, materiais ou projetos.')
    + (found.length ? `<div class="card-grid" style="margin-bottom:14px">${found.join('')}</div>` : '')
    + (tasks.length ? `<section class="panel"><h2>Atividades</h2><p class="meta">${tasks.length} encontradas${tasks.length>40?' · mostrando as primeiras 40':''}</p>
      ${tasks.slice(0,40).map(t=>`<div class="row"><span class="wrap">${e(t.title)} <small>${pretty(t.date,{day:'numeric',month:'short',year:'numeric'})} · ${e(t.kind)}</small></span>${btn('Abrir atividade','task',t.id)}</div>`).join('')}</section>` : '')
    + (!found.length && !tasks.length ? empty('Nenhum resultado encontrado.') : '');
}
const novidades = () => head('Novidades de IA','Mudanças em GPT, Claude e outras IAs que podem entrar no seu plano de estudos.')
  + '<section id="news" aria-label="Edição de novidades"><p class="empty" role="status">Consultando as fontes…</p></section>';
export const views = {dia:dayView,agenda,cursos:courses,fiap,projetos:projects,radar,novidades,dados:dataView,pesquisa:(state,ui)=>search(state,ui.query)};
