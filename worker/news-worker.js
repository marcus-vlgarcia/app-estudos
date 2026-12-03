const feeds = [
  {name:'OpenAI', type:'official', language:'pt', brand:'ChatGPT / OpenAI', url:'https://openai.com/pt-BR/news/rss.xml', host:'openai.com'},
  {name:'Anthropic', type:'official', language:'en', brand:'Claude / Anthropic', url:'https://platform.claude.com/docs/en/release-notes/feed.xml', host:'platform.claude.com'},
  {name:'Google Brasil', type:'official', language:'pt', brand:'Gemini / Google', url:'https://blog.google/intl/pt-br/rss/', host:'blog.google'},
  {name:'GitHub', type:'official', language:'en', brand:'Microsoft / GitHub', url:'https://github.blog/changelog/label/copilot/feed/', host:'github.blog'},
  {name:'Canaltech', type:'article', language:'pt', url:'https://canaltech.com.br/rss/', host:'canaltech.com.br'},
  {name:'Tecnoblog', type:'article', language:'pt', url:'https://tecnoblog.net/feed/', host:'tecnoblog.net'},
  {name:'Olhar Digital', type:'article', language:'pt', url:'https://olhardigital.com.br/editorias/inteligencia-artificial/feed/', host:'olhardigital.com.br'},
  {name:'Código Fonte TV', type:'video', language:'pt', url:'https://www.youtube.com/feeds/videos.xml?channel_id=UCFuIUoyHB12qpYa8Jpxoxow', host:'www.youtube.com'},
  {name:'Hora de Codar', type:'video', language:'pt', url:'https://www.youtube.com/feeds/videos.xml?channel_id=UCDoFiMhpOnLFq1uG4RL4xag', host:'www.youtube.com'}
];
const editorials = [
  {title:'Claude Sonnet 4.5 chega ao fim na Claude API', brand:'Claude / Anthropic', stamp:'2026-11-30T13:00:00Z',
    summary:'A Anthropic marcou 30 de novembro como a data de retirada do Sonnet 4.5 na Claude API e aponta o Sonnet 5.5 como substituto. Integrações que usam o identificador antigo precisam revisar a migração.',
    practice:'Procure versões fixas nos seus projetos. Compare as saídas do substituto com os mesmos exemplos antes de trocar.',
    source:'Anthropic', url:'https://platform.claude.com/docs/en/about-claude/model-deprecations', language:'en'},
  {title:'O que o GPT-6.2 muda para quem estuda a API', brand:'ChatGPT / OpenAI', stamp:'2026-11-17T13:00:00Z',
    summary:'As variantes GPT-6.2 Astra e Sol foram anunciadas para as APIs Responses e Chat Completions. A escolha entre elas passa por qualidade, velocidade e custo para a sua tarefa.',
    practice:'Use os mesmos exemplos em ambos e compare acertos e tempo de resposta. Comece com uma tarefa pequena do seu laboratório de GPT.',
    source:'OpenAI', url:'https://help.openai.com/en/articles/9624314-model-release-notes', language:'en'},
  {title:'Gemini 4 Neon no aplicativo Gemini', brand:'Gemini / Google', stamp:'2026-11-18T13:00:00Z',
    summary:'O Google anunciou o Gemini 4 Neon e publicou uma explicação em português. Confira os requisitos do seu plano antes de contar com o recurso.',
    practice:'Compare a qualidade das referências e o esforço de revisão no mesmo documento de teste em Gemini, GPT e Claude.',
    source:'Google Brasil', url:'https://blog.google/intl/pt-br/novidades/tecnologia/apresentando-gemini-4-neon/', language:'pt'}
];
// Verified references from the original launch research. The original feed snapshot was overwritten.
const recoveredEdition = {
  day:'2026-11-30', status:'reconstructed', available:0, total:0,
  highlights:editorials,
  items:[
    {type:'article',brand:'Claude / Anthropic',source:'Canaltech',language:'pt',
      title:'Anthropic adia treino de próxima IA por temor de roubo de tecnologia pela China',
      stamp:'2026-11-30T22:02:00Z',
      summary:'A matéria relata que a Anthropic adiou o início do pré-treinamento para ganhar tempo de reforçar a segurança.',
      practice:'Identifique quais controles a empresa pretende reforçar e por que isso afeta o calendário.',
      url:'https://canaltech.com.br/inteligencia-artificial/anthropic-adia-treino-de-proxima-ia-por-temor-de-roubo-de-tecnologia-pela-china/'},
    {type:'article',brand:'ChatGPT / OpenAI',source:'Olhar Digital',language:'pt',
      title:'OpenAI segue Anthropic e propõe limites para avanço da IA',stamp:'2026-11-30T21:36:04Z',
      summary:'A matéria descreve a proposta de padrões de segurança e limites graduais para sistemas de IA mais capazes.',
      practice:'Compare a proposta com as práticas de revisão humana de um dos seus projetos.',
      url:'https://olhardigital.com.br/2026/11/30/inteligencia-artificial/openai-segue-anthropic-e-propoe-limites-para-avanco-da-ia/'},
    {type:'video',brand:'Claude / Anthropic',source:'Hora de Codar',language:'pt',
      title:'Os engenheiros da Anthropic PARARAM de criar agentes de IA (veja o que usam agora)',
      stamp:'2026-11-30T14:30:30Z',practice:'Observe como o autor diferencia agente e habilidade reutilizável.',
      url:'https://www.youtube.com/watch?v=UdsVQ9Qyec8'},
    {type:'video',brand:'Outras IAs',source:'Hora de Codar',language:'pt',
      title:'GLM-5.4 é INSANO! O novo modelo da Z.ai pensa em loop antes de responder',
      stamp:'2026-11-29T14:00:14Z',practice:'Observe os critérios usados na demonstração e compare com os seus testes.',
      url:'https://www.youtube.com/watch?v=w_NUt49MyXI'},
    {type:'video',brand:'Claude / Anthropic',source:'Hora de Codar',language:'pt',
      title:'A Anthropic MUDOU TUDO no MCP: o servidor agora ensina, pergunta e trabalha sozinho (MCP 2.0)',
      stamp:'2026-11-28T14:00:10Z',practice:'Anote quais exemplos são reproduzíveis com um servidor de teste.',
      url:'https://www.youtube.com/watch?v=2boMhoLHsn8'}
  ]
};
const topics = [
  ['ChatGPT / OpenAI', /chatgpt|openai|\bgpt[ -]?\d|\bcodex\b/i],
  ['Claude / Anthropic', /\bclaude\b|anthropic/i],
  ['Gemini / Google', /gemini|deepmind|notebooklm|antigravity/i],
  ['Microsoft / GitHub', /copilot|microsoft ai|power automate/i],
  ['Outras IAs', /mistral|deepseek|\bllama\b|meta ai|\bgrok\b|perplexity|qwen|\bglm[ -]?\d|siri|\bagentes?\b|\bIA\b|inteligência artificial/i]
];
const learning = [
  [/deprecated|deprecat|descontinu|aposentad|end of support/i, 'Revise versões fixadas nas suas integrações e execute testes antes de migrar.'],
  [/model|benchmark|avali|racioc[ií]nio/i,'Compare modelos com o mesmo conjunto de exemplos. Observe acerto, custo e tempo de resposta.'],
  [/\bapi\b|sdk|structured|estruturad|analytics/i,'Abra a documentação e reproduza um exemplo pequeno. Identifique o que muda em uma integração existente.'],
  [/agente|agent|mcp|plugin|automat|copilot/i,'Desenhe um fluxo com dados de teste. Defina onde a ação exige conferência humana.'],
  [/limite|seguran|safety|privacy|privacidade/i,'Identifique o risco e a medida proposta. Anote o que se aplica à sua entrega de IA empresarial.'],
  [/gemini notebook|notebooklm|documento|pdf/i,'Compare a qualidade das referências usando um documento de exemplo.'],
];
const practical = /lança|apresent|dispon[ií]v|rollout|release|\bapi\b|\bsdk\b|model|copilot|plugin|codex|automação|agente|skill|workspace|seguran|limite|chatgpt|claude|gemini/i;
const skip = /prote[ií]nas?|malware|exploit|ataque|viverem mais de mil|promoção|cupom|\bipo\b|ações sobem|ações caem|\bvalua[çc]/i;
const entities = { amp:'&', lt:'<', gt:'>', quot:'"', apos:"'", nbsp:' ', ndash:'–', mdash:'—',
  aacute:'á', agrave:'à', atilde:'ã', acirc:'â', eacute:'é', ecirc:'ê', iacute:'í', oacute:'ó',
  otilde:'õ', ocirc:'ô', uacute:'ú', ccedil:'ç', ldquo:'“', rdquo:'”', lsquo:'‘', rsquo:'’', hellip:'…' };
const editionDay = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'});
const maxAge = {official:21, article:10, video:35};
const snapshotKey = 'radar/novidades-v1.json';
const historyPrefix = 'radar/edicoes/';
let recent, pending;

function decode(input) {
  return input.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(original,key)=>{
      if (key.startsWith('#')) {
        const value = key[1].toLowerCase()==='x' ? parseInt(key.slice(2),16) : Number(key.slice(1));
        return value <= 0x10ffff ? String.fromCodePoint(value) : '';
      }
      return entities[key] || (entities[key.toLowerCase()] && key !== key.toLowerCase() ?
        entities[key.toLowerCase()].toUpperCase() : original);
    });
}
function clean(input) {
  return decode(decode(input)).replace(/<(script|style|figure)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
    .replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
}
function tag(xml,name) {
  return xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\/${name}>`, 'i'))?.[1] || '';
}
function allowedLink(raw,host) {
  try {
    const link = new URL(decode(raw).trim());
    if (link.protocol === 'https:' && link.hostname === host && !link.username && !link.password) return link.href;
  } catch {}
  return '';
}
function brief(text) {
  const [sentence] = text.split(/(?<=[.!?])\s+/);
  const words = sentence.split(/\s+/);
  return words.length > 18 ? words.slice(0,18).join(' ') + '…' : sentence;
}
function translateHeading(feed, url, context) {
  if (feed.brand === 'Claude / Anthropic') {
    const change = new URL(url).hash;
    if (/analytics/.test(change)) return 'Atualização nas métricas da Claude Enterprise API';
    if (/deprecat|retir|migration/.test(change)) return 'Mudança de versão ou suporte na plataforma Claude';
    if (/model/.test(change)) return 'Atualização de modelos na plataforma Claude';
    if (/skill|tool|mcp/.test(change)) return 'Mudança nas ferramentas da plataforma Claude';
    return 'Atualização da plataforma Claude';
  }
  if (/deprecat/i.test(context)) return 'Mudança de suporte a modelos no GitHub Copilot';
  if (/jetbrains/i.test(context)) return 'Novidades do GitHub Copilot para JetBrains';
  if (/billing/i.test(context)) return 'Mudanças de cobrança ou consumo no GitHub Copilot';
  return 'Atualização do GitHub Copilot';
}
export function parseFeed(xml,feed,now) {
  const rows = [];
  for (const [item] of xml.matchAll(/<(item|entry)(?:\s[^>]*)?>[\s\S]*?<\/\1>/gi)) {
    const title = clean(tag(item,'title'));
    const description = clean(tag(item,'description') || tag(item,'media:description'));
    const rawDate = clean(tag(item,'pubDate') || tag(item,'published'));
    const time = Date.parse(rawDate);
    const url = allowedLink(tag(item,'link') || item.match(/<link\s[^>]*?href=["']([^"']+)["']/i)?.[1] || '',feed.host);
    const titleTopic = topics.find(([,pattern])=>pattern.test(title));
    const related = titleTopic || topics.find(([,pattern])=>pattern.test(description));
    if (!title || !url || !Number.isFinite(time) || time > now + 3600000 ||
      now - time > maxAge[feed.type] * 86400000 || skip.test(title) || (!feed.brand && !related)) continue;
    if (feed.type === 'article' && (!titleTopic || !practical.test(title))) continue;
    if (feed.type === 'official' && (!practical.test(title + ' ' + description) || /customer-stories/.test(url))) continue;
    if (feed.name === 'Google Brasil' && !related) continue;
    const context = title + ' ' + description;
    const practice = learning.find(([pattern])=>pattern.test(context))?.[1] ||
      'Separe o que pode ser testado hoje e anote se a novidade muda alguma atividade do seu plano.';
    rows.push({
      type:feed.type, brand:feed.brand || related[0], source:feed.name, url, language:feed.language,
      title:feed.language==='en' ? translateHeading(feed,url,context) : title,
      originalTitle:feed.language==='en' ? title : '',
      excerpt:brief(description), practice, stamp:new Date(time).toISOString()
    });
    if (rows.length >= 10) break;
  }
  return rows;
}
async function getFeed(feed,now) {
  const response = await fetch(feed.url,{headers:{Accept:'application/rss+xml, application/atom+xml, application/xml, text/xml'},
    signal:AbortSignal.timeout(6500)});
  if (!response.ok) throw new Error('Feed indisponível');
  const body = await response.text();
  if (!/<(?:rss|feed)\b/i.test(body.slice(0,2500))) throw new Error('Resposta sem RSS');
  return parseFeed(body,feed,now);
}
function order(rows,type,max) {
  const count = new Map(), creators = new Map(), urls = new Set(), fingerprints = new Set();
  return rows.filter(row=>row.type===type).sort((a,b)=>b.stamp.localeCompare(a.stamp)).filter(row=>{
    const normalized = row.title.toLowerCase().match(/\p{L}+/gu) || [];
    const topic = normalized.slice(0,5).join(' ');
    const duplicateDelay = /ant[h]?ropic.*(adia|adiou|atras|espera)/i.test(row.title) ? 'claude-delay-'+row.stamp.slice(0,10) : topic;
    if (urls.has(row.url) || fingerprints.has(duplicateDelay) || (count.get(row.brand) || 0) >= (type==='official' ? 1 : 2)
      || (type==='video' && (creators.get(row.source)||0)>=2)) return false;
    urls.add(row.url); fingerprints.add(duplicateDelay);
    count.set(row.brand,(count.get(row.brand) || 0)+1);
    creators.set(row.source,(creators.get(row.source)||0)+1);
    return true;
  }).slice(0,max);
}
async function refresh(now,last) {
  const sources = await Promise.allSettled(feeds.map(feed=>getFeed(feed,now)));
  const available = sources.filter(source=>source.status==='fulfilled').length;
  const live = sources.flatMap((source,i)=>source.status==='fulfilled' ? source.value :
    (last?.items || []).filter(item=>item.source===feeds[i].name && now-Date.parse(item.stamp)<=maxAge[item.type]*86400000));
  const highlights = editorials.filter(item=>now-Date.parse(item.stamp)<=16*86400000 && now>=Date.parse(item.stamp));
  return {
    day:editionDay.format(now), checkedAt:new Date(now).toISOString(), available, total:feeds.length, highlights,
    items:[...order(live,'official',4),...order(live,'article',5),...order(live,'video',3)],
    status:available===0 ? 'unavailable' : available===feeds.length ? 'ok' : 'partial'
  };
}

function validDay(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const value = new Date(day + 'T00:00:00Z');
  return !Number.isNaN(value.getTime()) && value.toISOString().slice(0,10)===day;
}
const editionKey = day => `${historyPrefix}${day}.json`;
const archivable = data => data && validDay(data.day) && data.available > 0 &&
  Array.isArray(data.items) && Array.isArray(data.highlights);

async function archivedEdition(bucket, day) {
  const object = await bucket.get(editionKey(day));
  return object ? { data:await object.json(), etag:object.etag } : null;
}
async function saveEdition(bucket, data) {
  if (!archivable(data)) return false;
  for (let attempt=0; attempt<3; attempt++) {
    const existing = await archivedEdition(bucket,data.day);
    // Keep a complete edition if a later check loses sources, and reject out-of-order refreshes.
    if (existing && (existing.data.available>data.available || existing.data.checkedAt>=data.checkedAt)) return true;
    const onlyIf = existing ? {etagMatches:existing.etag} : new Headers({'If-None-Match':'*'});
    if (await bucket.put(editionKey(data.day),JSON.stringify(data),{onlyIf})) return true;
  }
  throw new Error('Conflito ao salvar a edição');
}
async function history(bucket) {
  const days = [];
  let cursor;
  do {
    const page = await bucket.list({prefix:historyPrefix,...(cursor ? {cursor} : {})});
    for (const object of page.objects) {
      const day = object.key.slice(historyPrefix.length,-5);
      if (object.key.endsWith('.json') && validDay(day)) days.push(day);
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return days.sort().reverse();
}

async function edition(bucket) {
  const now = Date.now(), day = editionDay.format(now);
  const fresh = item => item?.day===day && now-Date.parse(item.checkedAt) <
    (item.status==='ok' && item.archived ? 3 * 3600000 : 25 * 60000);
  if (fresh(recent)) return recent;
  if (!pending) pending = (async()=>{
    let previous, legacy;
    try {
      if (bucket) {
        const [snapshot, current] = await Promise.all([bucket.get(snapshotKey),archivedEdition(bucket,day)]);
        legacy = snapshot ? await snapshot.json() : undefined;
        const migrated = legacy?.day!==current?.data.day && await saveEdition(bucket,legacy);
        if (day>recoveredEdition.day && !await bucket.head(editionKey(recoveredEdition.day))) {
          await bucket.put(editionKey(recoveredEdition.day),JSON.stringify(recoveredEdition),
            {onlyIf:new Headers({'If-None-Match':'*'})});
        }
        previous = current ? {...current.data,archived:true} : legacy && {...legacy,archived:migrated};
      }
    } catch (error) {
      console.warn('Não foi possível recuperar a edição anterior:',error.message);
    }
    if (fresh(previous)) return recent=previous;
    const next = await refresh(now,previous || legacy || recent);
    let archived = false;
    try {
      if (bucket && archivable(next)) {
        archived = await saveEdition(bucket,next);
        // Only replace the old single snapshot after securing the per-day copy.
        const accepted = await archivedEdition(bucket,next.day);
        if (accepted?.data.checkedAt===next.checkedAt) await bucket.put(snapshotKey,JSON.stringify(next));
      }
    } catch (error) {
      console.warn('Não foi possível persistir a edição do Radar:',error.message);
    }
    return recent={...next,archived};
  })().finally(()=>{pending=null;});
  return pending;
}
function json(request,data,status=200) {
  return new Response(request.method==='HEAD' ? null : JSON.stringify(data),{status,headers:{
    'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
}
const types = {html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',png:'image/png'};

export default {
  async fetch(request,env) {
    const { pathname,searchParams } = new URL(request.url);
    if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
    if (pathname==='/api/novidades') {
      if (!searchParams.has('data')) return json(request,await edition(env.BUCKET));
      const day = searchParams.get('data');
      if (!validDay(day)) return json(request,{error:'Data inválida.'},400);
      try {
        const record = await archivedEdition(env.BUCKET,day);
        return record ? json(request,{...record.data,archived:true}) :
          json(request,{error:'Não há edição registrada para essa data.'},404);
      } catch {
        return json(request,{error:'Histórico temporariamente indisponível.'},503);
      }
    }
    if (pathname==='/api/novidades/historico') {
      try {
        return json(request,{days:await history(env.BUCKET)});
      } catch {
        return json(request,{error:'Histórico temporariamente indisponível.'},503);
      }
    }
    const path = pathname==='/' ? '/index.html' : pathname==='/favicon.ico' ? '/icone-plano-48.png' : pathname;
    if (!Object.hasOwn(assets,path)) return new Response('Página não encontrada.',{status:404});
    const type = types[path.split('.').at(-1)];
    const image = type==='image/png';
    const body = request.method==='HEAD' ? null : image ?
      Uint8Array.from(atob(assets[path]),value=>value.charCodeAt(0)) : assets[path];
    return new Response(body,{headers:{
      'Content-Type':image ? type : type+'; charset=utf-8',
      'Cache-Control':image?'public, max-age=3600':'no-cache',
      'X-Content-Type-Options':'nosniff'
    }});
  }
};
