const C='helpnepalinz-bigicon-20261230';
const META='helpnepalinz-notify-meta';
const CORE=['/','/jobs.html','/rooms.html','/business.html','/guides.html','/stories.html','/work-visa.html','/student-visa.html','/partner-dependent.html','/about.html','/contact.html','/brand.css','/brand.js','/logo.png?v=20261230bigicon','/icon-192.png?v=20261230bigicon','/icon-512.png?v=20261230bigicon','/site.webmanifest?v=20261230bigicon','/news.json','/update.json'];

self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==META).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const fresh=e.request.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname==='/'||u.pathname==='/news.json'||u.pathname==='/update.json'||u.pathname==='/brand.js'||u.pathname==='/sw.js';
  if(fresh){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('/'))));
  }else{
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r})));
  }
});

async function getMeta(){
  try{
    const c=await caches.open(META);
    const r=await c.match('/__hnz_notify_meta');
    if(r)return await r.json();
  }catch(e){}
  return {topics:[],seen:{}};
}
async function setMeta(m){
  const c=await caches.open(META);
  await c.put('/__hnz_notify_meta',new Response(JSON.stringify(m),{headers:{'Content-Type':'application/json'}}));
}
async function fetchJson(path){
  const r=await fetch(path+(path.includes('?')?'&':'?')+'t='+Date.now(),{cache:'no-store'});
  if(!r.ok)throw new Error(path+' '+r.status);
  return r.json();
}
function newsTopics(item){
  const s=((item.tag||'')+' '+(item.title||'')).toLowerCase();
  const t=['immigration'];
  if(/student|study|graduate|post-study/.test(s))t.push('student');
  if(/work|job|employer|aewv/.test(s))t.push('work');
  if(/partner|dependent|family|child/.test(s))t.push('dependent');
  if(/visitor|tourist|vac|visa application centre/.test(s))t.push('visitor');
  return t;
}
async function notify(title,body,url,tag){
  if(!('Notification' in self)||Notification.permission!=='granted')return;
  await self.registration.showNotification(title,{body:body,icon:'/icon-192.png?v=20261230bigicon',badge:'/icon-192.png?v=20261230bigicon',tag:tag,data:{url:url}});
}

// Check news.json + update.json + new community room/job posts.
// Honest limit: this runs when the site/app is opened (and periodic sync
// where the browser allows it). There is no server push yet.
async function checkUpdates(topics,baseline,lang){
  const meta=await getMeta();
  if(lang)meta.lang=lang;
  if(Array.isArray(topics)&&topics.length)meta.topics=topics;
  meta.seen=meta.seen||{};
  const want=meta.topics||[];
  const first=!meta.seen.news&&!meta.seen.update&&!meta.seen.posts;
  const quiet=baseline||first;

  try{
    const news=await fetchJson('/news.json');
    const item=(news.items&&news.items[0])||{};
    const sig=(news.updated||'')+'|'+(item.date||'')+'|'+(item.title||'');
    if(sig&&meta.seen.news&&meta.seen.news!==sig&&!quiet){
      const cats=newsTopics(item);
      if(cats.some(c=>want.includes(c))||!want.length){
        const ne=meta.lang==='ne';
        await notify(ne?'🔔 नयाँ समाचार — Help Nepali NZ':'🔔 New news — Help Nepali NZ',(ne?(item.title_ne||item.title):item.title)||'New immigration news on Help Nepali NZ',item.link_url||'/#immigration-news','hnz-news');
        try{if(self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge(1)}catch(e){}
        const cs=await clients.matchAll({type:'window',includeUncontrolled:true});
        cs.forEach(c=>c.postMessage({type:'HNZ_NEWS_NEW',title:item.title||''}));
      }
    }
    if(sig)meta.seen.news=sig;
  }catch(e){}

  try{
    const up=await fetchJson('/update.json');
    const sig=up.version||'';
    if(sig&&meta.seen.update&&meta.seen.update!==sig&&!quiet){
      const cats=Array.isArray(up.topics)?up.topics:[];
      if(!cats.length||cats.some(c=>want.includes(c))){
        await notify('🔔 Help Nepali NZ updated',up.message||'Something new on Help Nepali NZ',up.url||'/','hnz-update');
      }
    }
    if(sig)meta.seen.update=sig;
  }catch(e){}

  try{
    const posts=await fetchJson('https://pdfhunterr-sathi-default-rtdb.asia-southeast1.firebasedatabase.app/helpnz/posts.json?orderBy=%22%24key%22&limitToLast=30');
    const list=posts?Object.keys(posts).map(k=>Object.assign({id:k},posts[k])):[];
    const latest={rooms:null,jobs:null};
    list.forEach(p=>{
      const cat=(p.type||'').startsWith('room')?'rooms':(p.type||'').startsWith('job')?'jobs':null;
      if(cat&&(!latest[cat]||(p.t||0)>(latest[cat].t||0)))latest[cat]=p;
    });
    meta.seen.posts=meta.seen.posts||{};
    for(const cat of ['rooms','jobs']){
      const p=latest[cat];
      const sig=p?p.id+'|'+(p.t||''):'';
      if(sig&&meta.seen.posts[cat]&&meta.seen.posts[cat]!==sig&&!quiet&&want.includes(cat)){
        await notify(cat==='rooms'?'🏠 New room post — Help Nepali NZ':'💼 New job post — Help Nepali NZ',
          (p.title||'New post')+(p.city?' · '+p.city:''),
          cat==='rooms'?'/rooms.html':'/jobs.html','hnz-'+cat);
      }
      if(sig)meta.seen.posts[cat]=sig;
    }
  }catch(e){}

  await setMeta(meta);
}

self.addEventListener('message',e=>{
  const d=e.data||{};
  if(d.type==='HNZ_CHECK_UPDATES')e.waitUntil(checkUpdates(d.topics,!!d.baseline,d.lang));
});
self.addEventListener('periodicsync',e=>{
  if(e.tag==='hnz-check')e.waitUntil(checkUpdates(null,false));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();try{if(self.navigator&&self.navigator.clearAppBadge)self.navigator.clearAppBadge()}catch(err){}
  const url=(e.notification.data&&e.notification.data.url)||'/';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c){c.navigate(url);return c.focus()}}
    return clients.openWindow(url);
  }));
});

self.addEventListener('sync',e=>{if(e.tag==='hnz-check')e.waitUntil(checkUpdates(null,false))});
/* Web Push / FCM background message: works once a server sender
   (Cloud Function with service-account secret) sends to stored
   tokens. Payload JSON: {title,body,url} or FCM {notification:{...},data:{url}} */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(err){d={body:e.data?e.data.text():''}}
  const n=d.notification||d;
  const title=n.title||'🔔 New news — Help Nepali NZ';
  const url=(d.data&&d.data.url)||n.url||'/#immigration-news';
  e.waitUntil((async()=>{
    try{if(self.navigator&&self.navigator.setAppBadge)await self.navigator.setAppBadge(1)}catch(err){}
    await self.registration.showNotification(title,{body:n.body||'',icon:'/icon-192.png?v=20261230bigicon',badge:'/icon-192.png?v=20261230bigicon',tag:'hnz-news',data:{url:url}});
  })());
});
