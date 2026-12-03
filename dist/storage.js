import { seed, uid } from './plan.js?v=2';

const request = indexedDB.open('plano-intensivo-ia', 1);
const database = new Promise((resolve, reject) => {
  request.onupgradeneeded = () => request.result.createObjectStore('planner');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

export async function load() {
  const db = await database;
  const existing = await new Promise((resolve, reject) => {
    const read = db.transaction('planner').objectStore('planner').get('state');
    read.onsuccess = () => resolve(read.result);
    read.onerror = () => reject(read.error);
  });
  if (existing) return existing;
  const legacy = JSON.parse(localStorage.getItem('plano-intensivo-ia-v1') || '{}');
  const initial = seed(legacy);
  await save(initial);
  return initial;
}

export async function save(state) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('planner', 'readwrite');
    transaction.objectStore('planner').put(state, 'state');
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error || new Error('Gravação interrompida.'));
  });
}

export async function update(change) {
  const db = await database;
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('planner','readwrite');
    const store = transaction.objectStore('planner');
    const read = store.get('state');
    let next, error;
    read.onsuccess = () => {
      try {
        const current = read.result;
        next = change(current) || current;
        store.put(next,'state');
      } catch (failure) {
        error = failure;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(next);
    transaction.onabort = () => reject(error || transaction.error || new Error('Gravação interrompida.'));
  });
}

function encode(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function exportBackup(state) {
  const materials = await Promise.all(state.materials.map(async material => ({
    ...material, file: material.file ? await encode(material.file) : null
  })));
  return new Blob([JSON.stringify({ ...state, materials })], { type: 'application/json' });
}

const isObject = item => !!item && typeof item === 'object' && !Array.isArray(item);
const fields = (item, names) => isObject(item) && names.split(' ').every(key => typeof item[key] === 'string');
const dateValue = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value));
const numeric = (n, min, max) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
const records = (array, predicate) => Array.isArray(array) && array.every(predicate);
const interval = x => isObject(x) && numeric(x.start, 0, 8640000000000000) && numeric(x.end, x.start, 8640000000000000);
const validPdf = buffer => new TextDecoder().decode(buffer.slice(0,1024)).includes('%PDF-');

export async function checkPdf(file) {
  if (file.size > 20 * 1024 * 1024) throw new Error('O PDF deve ter até 20 MB.');
  if (!validPdf(await file.slice(0,1024).arrayBuffer())) throw new Error('Selecione um arquivo PDF válido.');
}

export async function parseBackup(file) {
  const data = JSON.parse(await file.text());
  if (isObject(data) && data.version === undefined && isObject(data.tasks)
    && records(data.summaries, x => fields(x,'title text'))) {
    return { old: true, migrated: seed(data) };
  }
  const valid = isObject(data) && data.version === 2
    && records(data.tasks, x => fields(x,'id date kind title course note') && dateValue(x.date)
      && numeric(x.minutes,1,900) && numeric(x.order,0,1e8) && numeric(x.priority,1,3)
      && typeof x.done === 'boolean' && records(x.history, h => fields(h,'from to at') && dateValue(h.from) && dateValue(h.to)))
    && records(data.courses, x => fields(x,'id track title platform link certificate evidence')
      && numeric(x.hours,0,10000) && numeric(x.progress,0,100) && typeof x.earned === 'boolean')
    && records(data.projects, x => fields(x,'id title repo demo notes') && records(x.items, y =>
      fields(y,'id title date kind') && typeof y.done === 'boolean' && (!y.date || dateValue(y.date))))
    && records(data.materials, x => fields(x,'id subject title summary essentials exercises review filename') &&
      (x.file === null || typeof x.file === 'string'))
    && records(data.radar, x => fields(x,'id title category relevance link note date checked') &&
      (!x.date || dateValue(x.date)) && (!x.checked || dateValue(x.checked)))
    && records(data.sessions, x => fields(x,'id title task') && records(x.parts,interval)
      && numeric(x.finished,0,8640000000000000))
    && (data.timer === null || (fields(data.timer,'task title') && records(data.timer.parts,interval)
      && (data.timer.started === null || numeric(data.timer.started,0,Date.now()))))
    && typeof data.review === 'string' && (!data.review || dateValue(data.review))
    && isObject(data.legacy) && isObject(data.legacy.tasks) && typeof data.legacy.reflection === 'string';
  if (!valid) throw new Error('Este arquivo não é um backup válido do Plano de Estudos.');
  for (const collection of [data.tasks,data.courses,data.projects,data.materials,data.radar,data.sessions]) {
    if (new Set(collection.map(item => item.id)).size !== collection.length) {
      throw new Error('O backup contém identificadores duplicados.');
    }
  }
  for (const material of data.materials) {
    if (material.file === null) continue;
    if (material.file.length > 28 * 1024 * 1024) throw new Error('O backup contém um PDF acima do limite.');
    const bytes = Uint8Array.from(atob(material.file), c => c.charCodeAt(0));
    material.file = new Blob([bytes], { type:'application/pdf' });
    await checkPdf(material.file);
  }
  return { old: false, migrated: data };
}

export function mergeLegacy(target, migrated) {
  target.materials.push(...migrated.materials.filter(item => !target.materials.some(current =>
    current.title === item.title && current.summary === item.summary)).map(item => ({...item,id:uid()})));
  target.legacy.tasks = {...migrated.legacy.tasks, ...target.legacy.tasks};
  target.legacy.reflection ||= migrated.legacy.reflection;
}
