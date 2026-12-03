import { today, date, weekday, pretty, minutes, uid, END } from './plan.js?v=2';
import { load, update, checkPdf, parseBackup, exportBackup, mergeLegacy } from './storage.js?v=2';
import { views, btn, options, e, empty, ordered, liveParts, totalMs, clock, progress } from './views.js?v=3';
import { showNews } from './news.js?v=6';

const $ = selector => document.querySelector(selector);
const themeToggle = $('#theme-toggle');
const accentSelect = $('#accent-select');
const toneSelect = $('#tone-select');
const accents = new Set(Array.from(accentSelect.options,option=>option.value));
const tones = new Set(Array.from(toneSelect.options,option=>option.value));
const themeStorageKey = 'plano-intensivo-tema';
const accentStorageKey = 'plano-intensivo-destaque';
const toneStorageKey = 'plano-intensivo-tom';

function updateThemeColor() {
  const styles = getComputedStyle(document.documentElement);
  const color = document.documentElement.dataset.theme === 'dark' ? '--paper' : '--accent';
  $('#theme-color').content = styles.getPropertyValue(color).trim();
}
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeToggle.setAttribute('aria-pressed',String(dark));
  $('#theme-icon').textContent = dark ? '☀' : '☾';
  updateThemeColor();
}
function setAccent(value) {
  const accent = accents.has(value) ? value : 'roxo';
  document.documentElement.dataset.accent = accent;
  accentSelect.value = accent;
  updateThemeColor();
}
function setTone(value) {
  const tone = tones.has(value) ? value : 'padrao';
  document.documentElement.dataset.tone = tone;
  toneSelect.value = tone;
}
setTheme(document.documentElement.dataset.theme === 'dark');
setAccent(document.documentElement.dataset.accent);
setTone(document.documentElement.dataset.tone);
themeToggle.hidden = false;
$('#accent-control').hidden = false;
$('#tone-control').hidden = false;
themeToggle.onclick = () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  setTheme(dark);
  try { localStorage.setItem(themeStorageKey,dark ? 'dark' : 'light'); } catch {}
};
accentSelect.onchange = () => {
  setAccent(accentSelect.value);
  try { localStorage.setItem(accentStorageKey,accentSelect.value); } catch {}
};
toneSelect.onchange = () => {
  setTone(toneSelect.value);
  try { localStorage.setItem(toneStorageKey,toneSelect.value); } catch {}
};
addEventListener('storage',event=>{
  if (event.key === themeStorageKey || event.key === null) setTheme(event.newValue === 'dark');
  if (event.key === accentStorageKey || event.key === null) setAccent(event.newValue);
  if (event.key === toneStorageKey || event.key === null) setTone(event.newValue);
});
const app = $('#app'), dialog = $('#editor'), form = $('#editor-form');
const ui = {anchor:today(), view:'Semana', status:'Todas', track:'', subject:'', earned:false, query:''};
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('plano-intensivo-ia') : null;
let state, submitEditor, noticeTimeout, dragId, editorBusy, displayedDay = today();

const currentView = () => location.hash.slice(1) || 'dia';
function navigate(page) {
  if (currentView() === page) render();
  else location.hash = page;
}
function render() {
  if (!state) return;
  const page = currentView();
  const view = Object.hasOwn(views,page) ? views[page] : views.dia;
  app.innerHTML = view(state,ui);
  app.setAttribute('aria-busy','false');
  for (const a of document.querySelectorAll('#nav a')) {
    if (a.hash === '#' + page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  displayedDay = today();
  $('#topdate').textContent = pretty(displayedDay,{weekday:'long',day:'numeric',month:'long'});
  tick();
  if (page === 'novidades') showNews($('#news'));
}
function notice(message) {
  $('#toast').textContent = message;
  clearTimeout(noticeTimeout);
  noticeTimeout = setTimeout(() => { $('#toast').textContent = ''; },5000);
}
async function commit(change) {
  state = await update(change);
  channel?.postMessage('updated');
  render();
}
if (channel) channel.onmessage = async () => {
  try { state = await load(); render(); } catch { notice('Não foi possível atualizar os dados entre abas.'); }
};
function tick() {
  if (!state) return;
  const now = Date.now(), time = clock(totalMs(liveParts(state.timer,now)));
  const display = $('#timer-display'), mini = $('#mini-timer');
  mini.hidden = !state.timer || currentView() === 'dia';
  if (state.timer && !mini.hidden) mini.textContent = (state.timer.started === null ? 'Pausada · ' : '') + time;
  if (display) {
    display.textContent = time;
    const values = progress(state,now);
    for (const [i,id] of ['daily','weekly'].entries()) {
      $('#' + id).textContent = minutes(values[i]);
      $('#' + id + '-bar').value = values[i];
    }
  }
}
setInterval(() => today() !== displayedDay ? render() : tick(),1000);

const defaultDay = value => {
  const d = value || today(), w = weekday(d);
  return w === 6 ? date(2,d) : w === 0 ? date(1,d) : d;
};
const field = (label,name,value = '',attrs = '') =>
  `<label class="field">${label}<input name="${name}" value="${e(value)}" ${attrs}></label>`;
const area = (label,name,value = '') =>
  `<label class="field">${label}<textarea name="${name}">${e(value)}</textarea></label>`;
const select = (label,name,rows,value) =>
  `<label class="field">${label}<select name="${name}">${options(rows,value)}</select></label>`;
const check = (label,name,on) =>
  `<label class="check-field"><input name="${name}" type="checkbox" ${on?'checked':''}>${label}</label>`;
const dateField = (label,name,value,required = false) =>
  field(label,name,value,'type="date" ' + (required ? 'required' : ''));
const fileField = (label,name,accept,required = false) =>
  `<label class="field">${label}<input name="${name}" type="file" accept="${accept}" ${required?'required':''}></label>`;
const urlField = (label,name,value) => field(label,name,value,'type="url" placeholder="https://"');
const string = (data,key) => String(data.get(key) || '').trim();
function required(data,key) {
  const value = string(data,key);
  if (!value) throw new Error('Preencha os campos obrigatórios.');
  return value;
}
function url(data,key) {
  const value = string(data,key);
  if (value && !/^https?:\/\//i.test(value)) throw new Error('Use um link que comece com https:// ou http://.');
  return value;
}
function replace(collection,item) {
  const index = collection.findIndex(x=>x.id===item.id);
  if (index < 0) collection.push(item);
  else collection[index] = item;
}
function edit(title, body, callback, button = 'Salvar', disabled = false) {
  submitEditor = callback;
  form.innerHTML = `<h2 id="dialog-title">${e(title)}</h2>${body}<p class="form-error" role="alert" hidden></p>
    <div class="form-actions"><button class="secondary" type="button" data-action="cancel">Cancelar</button>
    <button class="primary" type="submit" ${disabled?'disabled':''}>${e(button)}</button></div>`;
  if (!dialog.open) dialog.showModal();
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = event.submitter || form.querySelector('[type=submit]');
  if (button.disabled) return;
  const err = form.querySelector('.form-error');
  const callback = submitEditor;
  const data = new FormData(form);
  err.hidden = true;
  button.disabled = true;
  editorBusy = true;
  try {
    if (await callback(data) !== false) dialog.close();
  } catch (error) {
    err.textContent = error.message || 'Não foi possível salvar.';
    err.hidden = false;
  } finally {
    editorBusy = false;
    button.disabled = false;
  }
});
dialog.addEventListener('cancel', event => {
  if (editorBusy) event.preventDefault();
});

function move(task, to) {
  if (task.date === to) return;
  task.history.push({from:task.date,to,at:new Date().toISOString()});
  task.date = to;
}
function taskEditor(id, onDate) {
  const item = state.tasks.find(t=>t.id===id);
  const courseOptions = [['','Sem curso vinculado'],...state.courses.map(c=>[c.id,c.title])];
  const types = ['Aula','Laboratório','Exercício','Inglês','Projeto','Revisão','Tarefa'];
  const history = item?.history.slice().reverse() || [];
  edit(item?'Editar atividade':'Nova atividade',
    field('Título','title',item?.title,'required maxlength="180"')
    + `<div class="paired">${dateField('Data','date',item?.date || defaultDay(onDate),true)}
      ${field('Duração em minutos','minutes',item?.minutes || 30,'type="number" required min="1" max="900"')}</div>`
    + `<div class="paired">${select('Tipo','kind',types.map(t=>[t,t]),item?.kind || 'Tarefa')}
      ${select('Prioridade','priority',[['1','Alta'],['2','Normal'],['3','Baixa']],String(item?.priority || 2))}</div>`
    + select('Curso e material','course',courseOptions,item?.course || '')
    + area('O que concluir','note',item?.note) + check('Atividade concluída','done',item?.done)
    + (history.length ? `<details><summary>Histórico de reagendamento</summary>${history.map(h=>
      `<p class="meta">${pretty(h.from)} → ${pretty(h.to)} · alterado em ${pretty(today(Date.parse(h.at)))}</p>`).join('')}</details>` : ''),
    async data => {
      const when = required(data,'date');
      if ([0,6].includes(weekday(when))) throw new Error('Escolha uma data de segunda a sexta.');
      await commit(s => {
        const task = s.tasks.find(t=>t.id===id) || {id:uid(),date:when,order:Date.now()/100000,history:[]};
        move(task,when);
        Object.assign(task,{title:required(data,'title'),minutes:+data.get('minutes'),kind:string(data,'kind'),
          priority:+data.get('priority'),course:string(data,'course'),note:string(data,'note'),done:data.has('done')});
        replace(s.tasks,task);
      });
      notice('Atividade salva.');
    });
}
function courseEditor(id) {
  const c = state.courses.find(item=>item.id===id);
  edit(c?'Editar curso':'Novo curso', field('Nome do curso','title',c?.title,'required')
    + `<div class="paired">${field('Trilha','track',c?.track,'required')}${field('Plataforma','platform',c?.platform,'required')}</div>`
    + urlField('Link do curso','link',c?.link)
    + `<div class="paired">${field('Horas estimadas','hours',c?.hours ?? 0,'type="number" min="0" max="10000" step="0.1" required')}
      ${field('Progresso %','progress',c?.progress ?? 0,'type="number" min="0" max="100" required')}</div>`
    + field('Certificado oferecido ou condições','certificate',c?.certificate)
    + check('Certificado obtido','earned',c?.earned) + urlField('Link do comprovante','evidence',c?.evidence),
    async data => {
      const item = {id:c?.id || uid(),title:required(data,'title'),track:required(data,'track'),
        platform:required(data,'platform'),link:url(data,'link'),hours:+data.get('hours'),progress:+data.get('progress'),
        certificate:string(data,'certificate') || 'A verificar',earned:data.has('earned'),evidence:url(data,'evidence')};
      await commit(s=>replace(s.courses,item));
      if (ui.track && ui.track !== item.track) { ui.track = item.track; render(); }
      notice('Curso salvo.');
    });
}
function materialEditor(id) {
  const m = state.materials.find(item=>item.id===id);
  edit(m?'Editar material':'Adicionar material', field('Disciplina','subject',m?.subject || ui.subject,'required')
    + field('Título','title',m?.title,'required')
    + fileField(m?.file?'Substituir PDF · até 20 MB':'Anexar PDF · até 20 MB','pdf','.pdf,application/pdf')
    + (m?.file ? `<p class="meta wrap">Arquivo atual: ${e(m.filename)}</p>` : '')
    + area('Resumo enxuto','summary',m?.summary) + area('Assuntos essenciais','essentials',m?.essentials)
    + area('Exercícios','exercises',m?.exercises) + area('Revisão','review',m?.review),
    async data => {
      const file = data.get('pdf'), hasFile = file?.size > 0;
      if (hasFile) await checkPdf(file);
      const item = {id:m?.id || uid(),subject:required(data,'subject'),title:required(data,'title'),
        summary:string(data,'summary'),essentials:string(data,'essentials'),exercises:string(data,'exercises'),
        review:string(data,'review'),file:hasFile ? file.slice(0,file.size,'application/pdf') : m?.file || null,
        filename:hasFile ? file.name : m?.filename || ''};
      await commit(s=>replace(s.materials,item));
      if (ui.subject && ui.subject !== item.subject) { ui.subject = item.subject; render(); }
      notice('Material salvo.');
    });
}
function projectEditor(id) {
  const p = state.projects.find(item=>item.id===id);
  edit(p?'Editar projeto':'Novo projeto',field('Nome','title',p?.title,'required')
    + urlField('Repositório GitHub','repo',p?.repo) + urlField('Link da demonstração','demo',p?.demo)
    + area('Aprendizados','notes',p?.notes), async data => {
      await commit(s=>{
        const item = {id:p?.id || uid(),title:required(data,'title'),repo:url(data,'repo'),demo:url(data,'demo'),
          notes:string(data,'notes'),items:s.projects.find(x=>x.id===id)?.items || []};
        replace(s.projects,item);
      });
      notice('Projeto salvo.');
    });
}
function itemEditor(combined) {
  const [projectId,id] = combined.split('|'), p = state.projects.find(x=>x.id===projectId);
  const item = p.items.find(x=>x.id===id);
  edit(item?'Editar tarefa ou marco':'Adicionar tarefa ou marco',field('Título','title',item?.title,'required')
    + select('Tipo','kind',[['Tarefa','Tarefa'],['Marco','Marco']],item?.kind || 'Tarefa')
    + dateField('Prazo','date',item?.date || '') + check('Concluído','done',item?.done),
    async data => {
      await commit(s=>replace(s.projects.find(x=>x.id===projectId).items,{
        id:item?.id || uid(),title:required(data,'title'),kind:string(data,'kind'),
        date:string(data,'date'),done:data.has('done')
      }));
      notice('Tarefa ou marco salvo.');
    });
}
function radarEditor(id) {
  const entry = state.radar.find(item=>item.id===id);
  edit(entry?'Editar novidade':'Registrar novidade',field('Título','title',entry?.title,'required')
    + select('Categoria','category',['Ferramenta','Curso','Tecnologia'].map(x=>[x,x]),entry?.category || 'Ferramenta')
    + select('Relevância','relevance',['Aplicável','Para observar','Tendência passageira'].map(x=>[x,x]),entry?.relevance || 'Para observar')
    + urlField('Fonte','link',entry?.link) + area('Impacto para o plano','note',entry?.note),
    async data => {
      await commit(s=>replace(s.radar,{id:entry?.id || uid(),title:required(data,'title'),category:string(data,'category'),
        relevance:string(data,'relevance'),link:url(data,'link'),note:string(data,'note'),
        date:entry?.date || today(),checked:entry?.checked || ''}));
      notice('Novidade registrada.');
    });
}
function overdueEditor() {
  const now = today();
  const list = ordered(state.tasks.filter(t=>t.date<now && !t.done));
  const limit = list.length > 40 ? '<p class="meta">Exibindo 40 atividades para facilitar a seleção.</p>' : '';
  const rows = list.slice(0,40).map(t=>`<div class="row"><label class="check-field">
    <input type="checkbox" name="tasks" value="${e(t.id)}"><span>${e(t.title)} · ${pretty(t.date)} · ${minutes(t.minutes)}</span></label>
    ${btn('Editar data','task',t.id,'quiet')}</div>`).join('');
  edit('Atividades atrasadas',list.length ? `<p>Selecione as atividades. A sugestão procura vagas de segunda a sexta, respeitando 3 h por dia. Sem vagas no ciclo, as datas serão posteriores a agosto.</p>${limit}${rows}` :
    empty('Você está sem atividades atrasadas.'), data=>{
    const ids = new Set(data.getAll('tasks'));
    if (!ids.size) throw new Error('Selecione pelo menos uma atividade.');
    const plan = suggest(state,ids,now);
    if (!plan.length) throw new Error('Nenhuma atividade selecionada cabe em 3 h. Edite a data ou a duração dessas atividades.');
    const failed = ids.size - plan.length;
    edit('Confirmar reagendamento', `<p>${plan.length} atividade(s) serão reagendadas. O histórico mantém a data original.</p>
      ${failed ? `<p class="meta">${failed} atividade(s) sem vaga ou com mais de 3 h precisam de ajuste manual.</p>` : ''}
      ${plan.map(({task,to})=>`<div class="row"><span class="wrap">${e(task.title)}</span><small>${pretty(task.date)} → ${pretty(to,{day:'numeric',month:'short',year:'numeric'})}</small></div>`).join('')}`,
    async ()=>{
      await commit(s=>{
        const updated = suggest(s,ids,now);
        if (JSON.stringify(updated.map(x=>[x.task.id,x.to])) !== JSON.stringify(plan.map(x=>[x.task.id,x.to]))) {
          throw new Error('A agenda mudou. Gere uma nova sugestão.');
        }
        updated.forEach(({task,to})=>move(task,to));
      });
      notice('Atividades reagendadas. Histórico preservado.');
    },'Confirmar');
    return false;
  },'Ver sugestão',!list.length);
}
function suggest(s,ids,now) {
  const used = new Map();
  for (const t of s.tasks) used.set(t.date,(used.get(t.date)||0)+t.minutes);
  const plan = [];
  const limit = date(365, now > END ? now : END);
  for (const task of ordered(s.tasks.filter(t=>ids.has(t.id) && t.date<now && !t.done))) {
    if (task.minutes > 180) continue;
    for (let to=defaultDay(now); to<=limit; to=defaultDay(date(1,to))) {
      const load = used.get(to) || 0;
      if (load + task.minutes > 180) continue;
      used.set(to,load + task.minutes);
      plan.push({task,to});
      break;
    }
  }
  return plan;
}
function download(blob, name) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(href),60000);
}
function importEditor() {
  edit('Importar backup',fileField('Arquivo exportado pelo painel','backup','.json,application/json',true), async data=>{
    const backup = await parseBackup(data.get('backup')).catch(error=>{
      throw error instanceof SyntaxError ? new Error('O arquivo não contém um backup em JSON válido.') : error;
    });
    edit('Confirmar importação',backup.old ?
      '<p>Este backup é da versão anterior. Os resumos e o histórico serão adicionados aos dados atuais.</p>' :
      '<p>O backup substituirá todo o conteúdo neste navegador, inclusive sessões, progresso e PDFs. Exporte os dados atuais primeiro se quiser guardá-los.</p>',
    async ()=>{
      await commit(s=>{
        if (backup.old) mergeLegacy(s,backup.migrated);
        else return backup.migrated;
      });
      ui.track = ui.subject = '';
      render();
      notice('Backup importado.');
    },'Confirmar importação');
    return false;
  },'Verificar arquivo');
}
async function timerAction(action,id) {
  await commit(s=>{
    const now = Date.now();
    if (action === 'start') {
      if (s.timer) throw new Error('Já existe uma sessão aberta. Retome ou finalize antes de iniciar outra.');
      const task = s.tasks.find(t=>t.id===id);
      s.timer = {task:task?.id || '',title:task?.title || 'Sessão livre',parts:[],started:now};
      return;
    }
    const timer = s.timer;
    if (!timer) throw new Error('A sessão já foi encerrada.');
    if (action === 'finish' || action === 'finish-task') {
      const parts = liveParts(timer,now);
      if (totalMs(parts) >= 1000) s.sessions.push({id:uid(),title:timer.title,task:timer.task,parts,finished:now});
      const task = action === 'finish-task' && s.tasks.find(t=>t.id===timer.task);
      if (task) task.done = true;
      s.timer = null;
    } else if (timer.started === null) {
      timer.started = now;
    } else {
      timer.parts = liveParts(timer,now);
      timer.started = null;
    }
  });
  if (action.startsWith('finish')) notice(action === 'finish-task'?'Sessão finalizada e atividade concluída.':'Sessão finalizada.');
}
function changePeriod(direction) {
  if (!direction) ui.anchor = today();
  else if (ui.view==='Mês') {
    const [year,month] = ui.anchor.split('-').map(Number);
    ui.anchor = new Date(Date.UTC(year,month-1+direction,1)).toISOString().slice(0,10);
  } else if (ui.view==='Semana') ui.anchor = date(direction*7,ui.anchor);
  else {
    do { ui.anchor = date(direction,ui.anchor); } while ([0,6].includes(weekday(ui.anchor)));
  }
  render();
}

const actions = {
  'task-new': id=>taskEditor('',id), task:id=>taskEditor(id), course:courseEditor,
  material:materialEditor, project:projectEditor, 'project-item':itemEditor,
  'radar-entry':radarEditor, overdue:overdueEditor, import:importEditor,
  cancel:()=>{ if (!editorBusy) dialog.close(); }, period:id=>changePeriod(+id),
  start:id=>timerAction('start',id), pause:()=>timerAction('pause'), finish:()=>timerAction('finish'),
  'finish-task':()=>timerAction('finish-task'),
  async review() { await commit(s=>{s.review=today();}); notice('Revisão mensal registrada.'); },
  async verify(id) { await commit(s=>{s.radar.find(r=>r.id===id).checked=today();}); notice('Verificação registrada.'); },
  async export() { download(await exportBackup(state),'plano-estudos-'+today()+'.json'); notice('Backup exportado.'); },
  pdf(id) {
    const item = state.materials.find(m=>m.id===id);
    if (!item?.file) throw new Error('PDF indisponível.');
    const href = URL.createObjectURL(item.file);
    const tab = window.open(href,'_blank');
    if (tab) tab.opener = null;
    else download(item.file,item.filename || 'material.pdf');
    setTimeout(()=>URL.revokeObjectURL(href),60000);
  }
};
document.addEventListener('click',async event=>{
  const button = event.target.closest('button[data-action]');
  if (!button || !state) return;
  try { await actions[button.dataset.action]?.(button.dataset.id); }
  catch (error) { notice(error.message || 'Não foi possível concluir a ação.'); }
});
document.addEventListener('change',async event=>{
  const input = event.target, toggle = input.dataset.toggle, {id,item} = input.dataset;
  const keys = {anchor:'anchor',view:'view','filter-status':'status',track:'track',earned:'earned',subject:'subject'};
  if (Object.hasOwn(keys,input.id)) {
    if (input.id === 'anchor' && !input.value) { input.value = ui.anchor; return; }
    ui[keys[input.id]] = input.type==='checkbox' ? input.checked : input.value;
    render();
    return;
  }
  if (!toggle) return;
  const checked = input.checked;
  try {
    await commit(s=>{
      const itemToCheck = toggle==='task' ? s.tasks.find(t=>t.id===id) :
        s.projects.find(p=>p.id===id)?.items.find(i=>i.id===item);
      if (!itemToCheck) throw new Error('Item indisponível. Atualize a página.');
      itemToCheck.done = checked;
    });
    notice(checked?'Marcado como concluído.':'Marcado como pendente.');
  } catch (error) { input.checked = !checked; notice(error.message); }
});
app.addEventListener('dragstart',event=>{
  const task = event.target.closest('.cal-task[draggable=true]');
  if (!task) return;
  dragId = task.dataset.id;
  event.dataTransfer.setData('text/plain',dragId);
  event.dataTransfer.effectAllowed = 'move';
});
app.addEventListener('dragover',event=>{
  const day = event.target.closest('.cal-day');
  if (!dragId || !day) return;
  event.preventDefault();
  day.classList.add('dragover');
});
app.addEventListener('dragleave',event=>{
  const day = event.target.closest('.cal-day');
  if (day && !day.contains(event.relatedTarget)) day.classList.remove('dragover');
});
function cancelDrag() {
  dragId = null;
  document.querySelectorAll('.dragover').forEach(day=>day.classList.remove('dragover'));
}
app.addEventListener('dragend',cancelDrag);
app.addEventListener('drop',async event=>{
  const day = event.target.closest('.cal-day'), id = dragId;
  cancelDrag();
  if (!id || !day) return;
  event.preventDefault();
  try {
    await commit(s=>{
      const item = s.tasks.find(t=>t.id===id);
      if (!item || item.done) throw new Error('Esta atividade não pode ser movida.');
      move(item,day.dataset.date);
    });
    notice('Atividade reagendada.');
  } catch (error) { notice(error.message); }
});
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded',String(document.body.classList.toggle('menu-open')));
$('#nav').addEventListener('click',event=>{
  if (event.target.closest('a')) {
    document.body.classList.remove('menu-open');
    $('#menu').setAttribute('aria-expanded','false');
  }
});
$('#mini-timer').onclick = ()=>navigate('dia');
$('#search-form').onsubmit = event => {
  event.preventDefault();
  ui.query = $('#search').value.trim();
  if (ui.query) navigate('pesquisa');
  else navigate('dia');
};
document.addEventListener('keydown',event=>{
  if (event.key==='/' && !dialog.open && !event.target.closest('input,textarea,select,[contenteditable]')) {
    event.preventDefault();
    $('#search').focus();
  }
});
addEventListener('hashchange',()=>{ render(); scrollTo(0,0); });
try {
  state = await load();
  render();
} catch {
  app.setAttribute('aria-busy','false');
  app.innerHTML = '<h1>Não foi possível abrir os dados</h1><p>Permita o armazenamento neste navegador e recarregue a página.</p>';
}
