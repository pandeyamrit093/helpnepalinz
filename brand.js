(function(){
'use strict';
var TOPICS=['student','work','dependent','visitor','rooms','jobs','immigration'];
var reg=null,deferred=null;
function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function topics(){try{var t=JSON.parse(lsGet('hnzNotifyTopics')||'null');if(Array.isArray(t))return t.filter(function(x){return TOPICS.indexOf(x)>-1})}catch(e){}return TOPICS.slice()}
function optedIn(){return lsGet('hnzNotifyOptIn')==='1'}
function supported(){return 'Notification' in window&&'serviceWorker' in navigator}
function status(msg){var el=document.getElementById('notifyStatus');if(el)el.textContent=msg}
function paint(){
  var bell=document.getElementById('notifyBell'),on=document.getElementById('notifyOnBtn'),off=document.getElementById('notifyOffBtn');
  var t=topics();
  document.querySelectorAll('.notify-topic').forEach(function(c){c.checked=t.indexOf(c.value)>-1});
  if(!supported()){
    if(bell)bell.textContent='🔔 Alerts: install app first';
    status('This browser cannot show alerts here. Install the app (📲 Install app) and open it, then tap the bell. Or use WhatsApp share below.');
    return;
  }
  if(Notification.permission==='denied'){
    if(bell)bell.textContent='🔕 Alerts blocked';
    status('Alerts are blocked in your browser settings. Tap the 🔒/ⓘ icon near the address, allow Notifications for helpnepalinz.com, then tap the bell again. WhatsApp share below also works.');
  }else if(optedIn()&&Notification.permission==='granted'){
    if(bell)bell.textContent='🔔 Alerts on';
    if(on)on.textContent='🔔 Alerts on — tap to test';
    status('Alerts ON for: '+(t.length?t.join(', '):'nothing — tick a topic')+'. We check for immigration news, site updates, and new room/job posts when you open the site/app. No server push yet, so alerts do not arrive while the app is fully closed for a long time.');
  }else{
    if(bell)bell.textContent='🔔 Turn on alerts';
    if(on)on.textContent='🔔 Turn on alerts';
    status('Tick what you want, then turn on alerts. Choices save on this phone only.');
  }
  if(off)off.hidden=!(optedIn()&&supported()&&Notification.permission==='granted');
}
function sendCheck(baseline){
  if(!reg||!reg.active)return;
  reg.active.postMessage({type:'HNZ_CHECK_UPDATES',topics:topics(),baseline:!!baseline});
  if('periodicSync' in reg&&optedIn()){
    reg.periodicSync.register('hnz-check',{minInterval:12*60*60*1000}).catch(function(){});
  }
}
function showWelcome(){
  var opts={body:'You will get alerts for your chosen topics when the site/app checks for updates.',icon:'/icon-192.png?v=20261230feedback2',badge:'/icon-192.png?v=20261230feedback2',tag:'hnz-welcome',data:{url:'/'}};
  if(reg&&reg.showNotification)return reg.showNotification('🔔 Help Nepali NZ alerts on',opts).catch(function(){try{new Notification('🔔 Help Nepali NZ alerts on',opts)}catch(e){}});
  try{new Notification('🔔 Help Nepali NZ alerts on',opts)}catch(e){}
  return Promise.resolve();
}
function turnOn(){
  if(!supported()){paint();return}
  if(!topics().length){status('Tick at least one topic first — Student, Work, Dependent, Visitor, Rooms, Jobs or Immigration.');return}
  Notification.requestPermission().then(function(p){
    if(p==='granted'){
      lsSet('hnzNotifyOptIn','1');paint();sendCheck(true);showWelcome();
    }else{paint()}
  }).catch(function(){paint()});
}
if('serviceWorker' in navigator){
  var hnzReloaded=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(hnzReloaded)return;try{if(sessionStorage.getItem('hnzSwReload')==='20261230feedback2')return;sessionStorage.setItem('hnzSwReload','20261230feedback2');}catch(e){}hnzReloaded=true;location.reload();});
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('/sw.js?v=20261230feedback2',{updateViaCache:'none'}).then(function(r){
      reg=r;if(r.update)r.update().catch(function(){});
      if(optedIn()&&supported()&&Notification.permission==='granted')sendCheck(false);
      paint();
    }).catch(function(){paint()});
  });
  setInterval(function(){if(optedIn()&&supported()&&Notification.permission==='granted')sendCheck(false)},30*60*1000);
  document.addEventListener('visibilitychange',function(){
    if(!document.hidden&&optedIn()&&supported()&&Notification.permission==='granted')sendCheck(false);
  });
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e});
document.addEventListener('DOMContentLoaded',paint);
document.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('#installBtn,#installTopLink,.js-install,#notifyBell,#notifyOnBtn,#notifyOffBtn'):null;
  if(!t)return;
  if(t.id==='installBtn'||t.id==='installTopLink'||t.classList.contains('js-install')){
    e.preventDefault();
    if(deferred){deferred.prompt();deferred.userChoice.then(function(){deferred=null})}
    else alert('To install: tap the ⋮ menu in Chrome (top right), then tap "Add to Home screen" / "Install app". On iPhone: tap Share, then "Add to Home Screen".');
    return;
  }
  if(t.id==='notifyBell'){
    var panel=document.getElementById('notifyPanel');
    if(panel){panel.hidden=!panel.hidden;if(!panel.hidden)panel.scrollIntoView({behavior:'smooth',block:'nearest'})}
    paint();return;
  }
  if(t.id==='notifyOnBtn'){turnOn();return}
  if(t.id==='notifyOffBtn'){lsSet('hnzNotifyOptIn','0');paint();status('Alerts turned off on this phone. Your topic choices are saved if you turn them on again.')}
});
document.addEventListener('change',function(e){
  if(!e.target.classList||!e.target.classList.contains('notify-topic'))return;
  var t=[];
  document.querySelectorAll('.notify-topic').forEach(function(c){if(c.checked)t.push(c.value)});
  lsSet('hnzNotifyTopics',JSON.stringify(t));
  paint();
  if(optedIn()&&supported()&&Notification.permission==='granted')sendCheck(true);
});
})();
/* Three-dot menu drawer v2026.12.26-threedot */
(function(){
var dots=document.getElementById('hnzDots'),drawer=document.getElementById('hnzDrawer'),
    scrim=document.getElementById('hnzScrim'),closeBtn=document.getElementById('hnzDrawerClose');
if(!dots||!drawer)return;
function openDrawer(){
 drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');
 dots.setAttribute('aria-expanded','true');if(scrim)scrim.hidden=false;
 document.body.classList.add('hnz-drawer-open');
 if(closeBtn)closeBtn.focus();
}
function closeDrawer(){
 drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');
 dots.setAttribute('aria-expanded','false');if(scrim)scrim.hidden=true;
 document.body.classList.remove('hnz-drawer-open');
}
dots.addEventListener('click',function(){
 if(drawer.classList.contains('open'))closeDrawer();else openDrawer();
});
if(closeBtn)closeBtn.addEventListener('click',function(){closeDrawer();dots.focus()});
if(scrim)scrim.addEventListener('click',closeDrawer);
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&drawer.classList.contains('open')){closeDrawer();dots.focus()}
});
drawer.addEventListener('click',function(e){
 var a=e.target.closest?e.target.closest('a'):null;
 if(!a)return;
 var href=a.getAttribute('href')||'';
 var hash=href.indexOf('#')>-1?href.slice(href.indexOf('#')):'';
 var onHome=(location.pathname==='/'||location.pathname==='/index.html');
 closeDrawer();
 if(hash&&onHome){
  var el=null;try{el=document.querySelector(hash)}catch(err){}
  if(el){
   e.preventDefault();
   var d=el.closest?el.closest('details'):null;if(d)d.open=true;
   var inner=el.querySelector?el.querySelector('details'):null;if(inner)inner.open=true;
   if(history.replaceState)history.replaceState(null,'',hash);
   setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'})},60);
  }
 }
});
})();

/* all8 2026.12.27: WhatsApp share, drawer links, today date */
(function(){
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){
 try{
  var today=new Date().toLocaleDateString('en-NZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  document.querySelectorAll('.hnz-today').forEach(function(e){e.textContent=today});
  /* Menu order v2026.12.27-menuorder: static drawer in HTML is the order
     (Main: Home/Rooms/Jobs/Business/Guides/Feedback first; CV/English/Stories lower).
     Do not inject links at the top of the drawer. */
  var ver=document.querySelector('.hnz-drawer-ver');if(ver)ver.textContent='v2026.12.27-menuorder';
  if(!document.getElementById('hnzWhatsAppShare')&&!document.querySelector('a[href*="wa.me"],a[href*="api.whatsapp.com"]')&&location.pathname.indexOf('admin')===-1){
    var a=document.createElement('a');a.id='hnzWhatsAppShare';
    a.href='https://wa.me/?text='+encodeURIComponent(document.title+'\n'+location.origin+location.pathname);
    a.target='_blank';a.rel='noopener';
    a.textContent=(localStorage.getItem('hnzLang')==='ne')?'💬 WhatsApp मा share गर्नुहोस् — नेपाली साथीलाई मद्दत':'💬 Share on WhatsApp — help a Nepali friend';a.setAttribute('aria-label',a.textContent);
    a.style.cssText='display:block;max-width:980px;margin:16px auto;background:#25D366;color:#063b1e;text-align:center;font-weight:800;font-size:20px;padding:17px 14px;border-radius:16px;text-decoration:none;min-height:56px;box-sizing:border-box;width:calc(100% - 28px)';
    var main=document.querySelector('main');
    if(main&&main.firstElementChild)main.insertBefore(a,main.children[Math.min(2,main.children.length)]);
    else if(main)main.appendChild(a);
  }
 }catch(e){}
});
})();

/* Floating EN/Nepali circles v2026.12.28-floatinglang */
(function(){
if(location.pathname.indexOf('admin')>-1)return;
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){
 try{
  var lang='en';try{lang=localStorage.getItem('hnzLang')||'en'}catch(e){}
  if(lang!=='ne')lang='en';
  var wrap=document.createElement('div');wrap.id='hnzLangCircles';wrap.setAttribute('role','group');wrap.setAttribute('aria-label','Language / भाषा');
  wrap.innerHTML='<button type="button" class="en" data-lang="en" aria-label="Read in English">EN</button><button type="button" class="ne" data-lang="ne" aria-label="नेपालीमा पढ्नुहोस्">नेपाली</button>';
  document.body.appendChild(wrap);
  function apply(){
    document.body.classList.remove('lang-ne');document.body.classList.toggle('hnz-lang-ne',lang==='ne');
    document.documentElement.lang='en';/* keep en: page body is English, stops Chrome Translate popup */
    wrap.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===lang?'true':'false')});
    document.querySelectorAll('[data-en][data-ne]').forEach(function(e){e.textContent=lang==='ne'?e.dataset.ne:e.dataset.en});
  }
  wrap.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button[data-lang]'):null;if(!b)return;
    var want=b.dataset.lang;if(want===lang){apply();return}
    lang=want;try{localStorage.setItem('hnzLang',lang)}catch(err){}
    /* Homepage has its own translation dictionary behind .hnzLangBtn */
    var hero=document.querySelector('header .hnzLangBtn, .hero .hnzLangBtn');
    if(hero)hero.click();
    apply();
  });
  apply();
 }catch(e){}
});
})();

/* Saved region across sectors v2026.12.29-allregions */
(function(){
var REGIONS=[
 ['Northland','Whangārei','northland',['whangarei','whangārei','kerikeri','kaitaia']],
 ['Auckland','Auckland','auckland',['auckland','manukau','takanini','papatoetoe','henderson','albany']],
 ['Waikato','Hamilton','waikato',['hamilton','waikato','cambridge','te awamutu','morrinsville','taupo','taupō']],
 ['Bay of Plenty','Tauranga','bay-of-plenty',['tauranga','rotorua','whakatane','whakatāne','mount maunganui']],
 ['Gisborne','Gisborne','gisborne',['gisborne']],
 ["Hawke's Bay",'Napier','hawkes-bay',['napier','hastings','hawke']],
 ['Taranaki','New Plymouth','taranaki',['new plymouth','taranaki','hawera']],
 ['Manawatū-Whanganui','Palmerston North','manawatu-whanganui',['palmerston north','whanganui','manawatu','manawatū']],
 ['Wellington','Wellington','wellington',['wellington','lower hutt','upper hutt','porirua']],
 ['Tasman','Richmond','tasman',['richmond','motueka','tasman']],
 ['Nelson','Nelson','nelson',['nelson']],
 ['Marlborough','Blenheim','marlborough',['blenheim','picton','marlborough']],
 ['West Coast','Greymouth','west-coast',['greymouth','hokitika','westport','west coast']],
 ['Canterbury','Christchurch','canterbury',['christchurch','canterbury','rolleston','rangiora','ashburton','timaru']],
 ['Otago','Dunedin','otago',['dunedin','otago','queenstown','wanaka','oamaru']],
 ['Southland','Invercargill','southland',['invercargill','southland','gore']]];
var CITY_REGION={Hamilton:'Waikato',Auckland:'Auckland',Wellington:'Wellington',Christchurch:'Canterbury',Napier:"Hawke's Bay"};
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{if(v)localStorage.setItem(k,v);else localStorage.removeItem(k)}catch(e){}}
function find(name){for(var i=0;i<REGIONS.length;i++)if(REGIONS[i][0]===name)return REGIONS[i];return null}
function saved(){var r=find(get('hnzRegion')||'');if(r)return r;var c=get('hnzCity');if(c&&CITY_REGION[c])return find(CITY_REGION[c]);return null}
function matches(text,r){if(!r)return true;text=(text||'').toLowerCase();var terms=[r[0].toLowerCase(),r[1].toLowerCase()].concat(r[3]);return terms.some(function(t){return text.indexOf(t)>-1})}
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){
 try{
 var path=location.pathname;
 var sector=/\/(jobs|rooms|business|study|places-to-visit|events)\.html$/.test(path);
 var home=(path==='/'||path==='/index.html');
 if(!sector&&!home)return;
 var current=saved();
 var bar=null,panel=null,title=null;
 function paint(){
   if(title)title.textContent=current?('📍 Your region: '+current[0]+' ('+current[1]+')'):'📍 All regions — whole New Zealand';
   if(panel)panel.querySelectorAll('button[data-region]').forEach(function(b){b.setAttribute('aria-pressed',(current&&b.dataset.region===current[0])||(!current&&b.dataset.region==='')?'true':'false')});
 }
 function filterPosts(){
   var posts=document.getElementById('posts');if(!posts)return;
   var cards=posts.querySelectorAll('article.card'),shown=0;
   cards.forEach(function(c){var on=matches(c.textContent,current);c.style.display=on?'':'none';if(on)shown++});
   var empty=document.getElementById('hnzRegionEmpty');
   if(current&&cards.length&&!shown){
     if(!empty){empty=document.createElement('p');empty.id='hnzRegionEmpty';empty.className='hnz-region-empty';posts.appendChild(empty)}
     empty.textContent='No posts in '+current[0]+' yet. Tap All regions above to see whole New Zealand, or post free for your region.';
     empty.style.display='';
   }else if(empty)empty.style.display='none';
 }
 function apply(){
   paint();
   /* Study colleges */
   var chip=document.querySelector('.region-chip[data-region="'+(current?current[0]:'All regions')+'"]');
   if(chip&&chip.getAttribute('aria-pressed')!=='true')chip.click();
   /* Business directory cards */
   var biz=document.querySelectorAll('.biz-card');
   if(biz.length){var n=0;biz.forEach(function(c){var on=!current||CITY_REGION[c.dataset.city]===current[0];c.style.display=on?'':'none';if(on)n++});
     var bc=document.getElementById('bizCount');if(bc)bc.textContent=n+' businesses shown'+(current?' — '+current[0]:' — all regions');
     document.querySelectorAll('.biz-chip').forEach(function(ch){ch.setAttribute('aria-pressed',(!current&&ch.dataset.city==='All')||(current&&ch.dataset.city===current[1])?'true':'false')});}
   /* Community posts: jobs / rooms / business */
   filterPosts();
   /* Events cards (keep short answer, add-event, FAQ) */
   if(/events\.html$/.test(path)){document.querySelectorAll('main section.card').forEach(function(c){var h=c.querySelector('h2');if(h&&/Add your event/.test(h.textContent))return;c.style.display=matches(c.textContent,current)?'':'none'})}
   /* Places: filter detailed region sections, keep All-16 + temples + tips */
   if(/places-to-visit\.html$/.test(path)){
     var heads=document.querySelectorAll('main h2');
     heads.forEach(function(h){
       var t=h.textContent,keep=true;
       if(/Hamilton|Waikato|Taupō/.test(t))keep=!current||current[0]==='Waikato';
       else if(/Auckland/.test(t))keep=!current||current[0]==='Auckland';
       else if(/Wellington/.test(t))keep=!current||current[0]==='Wellington';
       else if(/Christchurch|Canterbury/.test(t))keep=!current||current[0]==='Canterbury';
       else if(/Rotorua|Tauranga|Bay of Plenty/.test(t))keep=!current||current[0]==='Bay of Plenty';
       else if(/Queenstown|Dunedin|Otago/.test(t))keep=!current||current[0]==='Otago';
       var card=h.closest?h.closest('article,section'):null;
       if(card)card.style.display=keep?'':'none';
       else{var el=h;while(el){el.style.display=keep?'':'none';el=el.nextElementSibling;if(el&&el.tagName==='H2')break}}
     });
   }
   /* Homepage: advisers + study providers follow saved region */
   if(home){
     var adv=document.querySelector('[data-advregion="'+(current?current[2]:'all')+'"]');
     if(adv&&adv.getAttribute('aria-pressed')!=='true')adv.click();
     var prov=null;document.querySelectorAll('#cityRow [data-city]').forEach(function(b){if(current&&b.dataset.city===current[1])prov=b;if(!current&&b.dataset.city==='All cities')prov=b});
     if(prov&&prov.getAttribute('aria-pressed')!=='true')prov.click();
     var see=document.getElementById('seeAllRegions');
     if(see)see.textContent=current?('🇳🇿 '+current[0]+' — change region'):'🇳🇿 See all regions';
   }
 }
 function choose(r){
   current=r;set('hnzRegion',r?r[0]:'');set('hnzCity',r?r[1]:'');
   if(panel)panel.hidden=true;
   apply();
 }
 if(sector){
   var main=document.querySelector('main');if(!main)return;
   bar=document.createElement('div');bar.className='hnz-region-bar';bar.id='hnzRegionBar';
   bar.innerHTML='<strong id="hnzRegionTitle"></strong><span class="hnz-region-note">Jobs, rooms, colleges, business, places and events follow your region. Saved on this phone.</span>'+
   '<div class="hnz-region-actions"><button type="button" id="hnzRegionChange" aria-expanded="false">🇳🇿 Choose region</button><button type="button" class="alt" id="hnzRegionAll">All regions</button></div>'+
   '<div class="hnz-region-panel" id="hnzRegionPanel" hidden><div class="hnz-region-grid">'+
   '<button type="button" class="all" data-region="" aria-pressed="false">🇳🇿 All regions — whole New Zealand</button>'+
   REGIONS.map(function(r){return '<button type="button" data-region="'+r[0]+'" aria-pressed="false">'+r[0]+'<small>'+r[1]+'</small></button>'}).join('')+
   '</div></div>';
   var lead=main.querySelector('p.lead'),h1=main.querySelector('h1');
   if(lead&&lead.parentNode===main)main.insertBefore(bar,lead.nextSibling);
   else if(h1&&h1.parentNode===main)main.insertBefore(bar,h1.nextSibling);
   else main.insertBefore(bar,main.firstChild);
   title=bar.querySelector('#hnzRegionTitle');panel=bar.querySelector('#hnzRegionPanel');
   bar.querySelector('#hnzRegionChange').addEventListener('click',function(){panel.hidden=!panel.hidden;this.setAttribute('aria-expanded',panel.hidden?'false':'true');this.textContent=panel.hidden?'🇳🇿 Choose region':'✕ Close regions'});
   bar.querySelector('#hnzRegionAll').addEventListener('click',function(){choose(null)});
   panel.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button[data-region]'):null;if(!b)return;choose(b.dataset.region?find(b.dataset.region):null);
     var ch=bar.querySelector('#hnzRegionChange');ch.textContent='🇳🇿 Choose region';ch.setAttribute('aria-expanded','false');});
 }
 /* Direct clicks on existing filters also save region */
 document.addEventListener('click',function(e){
   var sc=e.target.closest?e.target.closest('.region-chip[data-region]'):null;
   if(sc){current=sc.dataset.region==='All regions'||sc.dataset.region==='Online'?null:find(sc.dataset.region);set('hnzRegion',current?current[0]:'');set('hnzCity',current?current[1]:'');paint();filterPosts();return}
   var bc2=e.target.closest?e.target.closest('.biz-chip[data-city]'):null;
   if(bc2){current=bc2.dataset.city==='All'?null:find(CITY_REGION[bc2.dataset.city]||'');set('hnzRegion',current?current[0]:'');set('hnzCity',current?current[1]:'');paint();filterPosts();return}
   var hb=e.target.closest?e.target.closest('.cityBtn'):null;
   if(hb&&home){current=hb.dataset.region?find(hb.dataset.region):find(CITY_REGION[hb.dataset.city]||'');setTimeout(apply,0)}
 });
 var postsEl=document.getElementById('posts');
 if(postsEl&&window.MutationObserver){var busy=false;new MutationObserver(function(){if(busy)return;busy=true;setTimeout(function(){busy=false;filterPosts()},0)}).observe(postsEl,{childList:true})}
 apply();
 }catch(e){}
});
})();

/* pro3 2026.12.29: trust bar, dedupe share, a11y + speed polish */
(function(){
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){try{
 var isAdmin=location.pathname.indexOf('admin')>-1;
 /* duplicate WhatsApp share: keep first only */
 var shares=document.querySelectorAll('#hnzWhatsAppShare');
 for(var i=1;i<shares.length;i++)shares[i].remove();
 /* trust bar above footer (honest, no fake stats) */
 if(!isAdmin&&!document.querySelector('.hnz-trust')){
  var f=document.querySelector('footer');
  if(f){var d=document.createElement('div');d.className='hnz-trust';
   d.innerHTML='✅ Free help for Nepali people in NZ · General information only — check official links before you decide · <a href="/contact.html#feedback">Send feedback</a> · <a href="mailto:info@helpnepalinz.com">info@helpnepalinz.com</a>';
   f.parentNode.insertBefore(d,f);}
 }
 /* current page in drawer/footer */
 document.querySelectorAll('.hnz-drawer a[href],footer a[href]').forEach(function(a){
  try{var p=new URL(a.href,location.origin).pathname;
   if(p===location.pathname||(p==='/'&&location.pathname==='/index.html'))a.setAttribute('aria-current','page');}catch(e){}
 });
 /* external links safe */
 document.querySelectorAll('a[target="_blank"]').forEach(function(a){
  var r=(a.getAttribute('rel')||'').split(/\s+/);
  if(r.indexOf('noopener')<0)r.push('noopener');
  a.setAttribute('rel',r.join(' ').trim());
 });
 /* images: async decode + lazy below the fold (keep first hero eager) */
 document.querySelectorAll('img').forEach(function(img,idx){
  if(!img.getAttribute('decoding'))img.setAttribute('decoding','async');
  if(idx>2&&!img.getAttribute('loading'))img.setAttribute('loading','lazy');
 });
 var ver=document.querySelector('.hnz-drawer-ver');if(ver)ver.textContent='v2026.12.30-pro4';
}catch(e){}});
})();

/* subscribe 2026.12.29: free subscribe, one record per anonymous uid,
   email optional. Subscriber count is PRIVATE (admin only) until admin
   turns on helpnz/settings/showSubscriberCount; then site shows the
   admin-published helpnz/publicStats/subscriberCount. No fake count. */
(function(){
function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
ready(function(){try{
 if(location.pathname.indexOf('admin')>-1)return;
 if(document.getElementById('hnzSubscribe'))return;
 var DB='https://pdfhunterr-sathi-default-rtdb.asia-southeast1.firebasedatabase.app';
 var card=document.createElement('section');card.className='hnz-subscribe';card.id='hnzSubscribe';
 card.setAttribute('aria-label','Subscribe free for updates');
 var done=false;try{done=localStorage.getItem('hnzSubscribed')==='1'}catch(e){}
 function paint(){
  if(done){
   card.innerHTML='<h2>🔔 Subscribed — thank you!</h2><p class="hnz-sub-done">✅ You are subscribed free.</p><p>New jobs, rooms, guides and immigration updates will be on this website. Open the site or tap 🔔 Alerts to see them.</p><p class="hnz-sub-count" id="hnzSubCount" hidden></p><button type="button" class="hnz-sub-unsub" id="hnzUnsub">Unsubscribe</button><p class="hnz-sub-note" id="hnzSubNote" role="status"></p>';
   card.querySelector('#hnzUnsub').addEventListener('click',unsubscribe);
  }else{
   card.innerHTML='<h2>🔔 Subscribe free — get updates</h2><p>Join free to support Help Nepali NZ and see new <strong>jobs, rooms, guides and immigration updates</strong> first. Email is optional.</p><p lang="ne">नि:शुल्क सदस्य बन्नुहोस् — नयाँ जागिर, कोठा र जानकारी पहिले हेर्नुहोस्।</p><p class="hnz-sub-count" id="hnzSubCount" hidden></p><div class="hnz-sub-row"><input type="email" id="hnzSubEmail" placeholder="Email (optional)" autocomplete="email" aria-label="Email optional"><button type="button" id="hnzSubBtn">🔔 Subscribe free</button></div><p class="hnz-sub-note" id="hnzSubNote" role="status">Free forever. No spam. One tap only — we never sell your details.</p>';
   card.querySelector('#hnzSubBtn').addEventListener('click',subscribe);
  }
  showPublicCount();
 }
 function showPublicCount(){
  /* public count only if admin switched it on; otherwise stays hidden */
  fetch(DB+'/helpnz/settings/showSubscriberCount.json').then(function(r){return r.json()}).then(function(on){
   if(on!==true)return;
   return fetch(DB+'/helpnz/publicStats/subscriberCount.json').then(function(r){return r.json()}).then(function(n){
    var el=document.getElementById('hnzSubCount');
    if(el&&typeof n==='number'&&n>0){el.textContent='👥 '+n.toLocaleString('en-NZ')+' people already subscribed';el.hidden=false;}
   });
  }).catch(function(){});
 }
 function loadFirebase(cb,fail){
  function init(){
   try{
    if(!firebase.apps.length)firebase.initializeApp({apiKey:"AIzaSyCu8sH0vBu61EcBWweHHKAd7T1lZND-wsI",authDomain:"pdfhunterr-sathi.firebaseapp.com",databaseURL:DB,projectId:"pdfhunterr-sathi",appId:"1:422427370911:web:800eaed008a2f030ec09aa"});
   }catch(e){}
   var done=false,off=null;off=firebase.auth().onAuthStateChanged(function(u){if(done)return;done=true;if(off)off();if(u)cb(u.uid);else firebase.auth().signInAnonymously().then(function(r){cb(r.user.uid)}).catch(fail);});
  }
  if(window.firebase&&firebase.database){init();return;}
  var srcs=['https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js'];
  (function next(i){if(i>=srcs.length){init();return;}var sc=document.createElement('script');sc.src=srcs[i];sc.onload=function(){next(i+1)};sc.onerror=fail;document.head.appendChild(sc);})(0);
 }
 function note(m){var n=document.getElementById('hnzSubNote');if(n)n.textContent=m;}
 function subscribe(){
  var btn=document.getElementById('hnzSubBtn');if(btn)btn.disabled=true;
  var email=(document.getElementById('hnzSubEmail').value||'').trim().toLowerCase().slice(0,120);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){note('Please check the email, or leave it empty and tap Subscribe.');if(btn)btn.disabled=false;return;}
  note('Subscribing…');
  loadFirebase(function(uid){
   var rec={uid:uid,t:Date.now(),page:location.pathname};if(email)rec.email=email;
   firebase.database().ref('helpnz/subscribers/'+uid).set(rec).then(finish).catch(function(){
    /* fallback until new rules are published: private contact record */
    firebase.database().ref('helpnz/contact').push({name:'Anonymous',email:email,message:'Subscribe free',kind:'subscribe',page:location.pathname,uid:uid,t:Date.now()}).then(finish).catch(function(){
     note('Could not subscribe right now. Please try again soon.');if(btn)btn.disabled=false;});
   });
  },function(){note('Could not connect. Please try again soon.');if(btn)btn.disabled=false;});
  function finish(){done=true;try{localStorage.setItem('hnzSubscribed','1')}catch(e){}paint();if(window.HNZEnableNewsAlerts)window.HNZEnableNewsAlerts(true);}
 }
 function unsubscribe(){
  note('Unsubscribing…');
  loadFirebase(function(uid){
   firebase.database().ref('helpnz/subscribers/'+uid).remove().then(fin).catch(function(){note('Could not unsubscribe right now. Please try again soon.');});
  },function(){note('Could not connect. Please try again soon.');});
  function fin(){done=false;try{localStorage.removeItem('hnzSubscribed')}catch(e){}paint();}
 }
 paint();
 var trust=document.querySelector('.hnz-trust'),foot=document.querySelector('footer');
 if(trust&&trust.parentNode)trust.parentNode.insertBefore(card,trust);
 else if(foot&&foot.parentNode)foot.parentNode.insertBefore(card,foot);
 else document.body.appendChild(card);
}catch(e){}});
})();

/* news alerts 2026.12.30: installed-app news notification.
   Real behaviour now: on open/return/15-min check of /news.json, new
   headline since last seen => red banner + app badge + system
   notification (if permission granted). Periodic Background Sync
   where Chrome allows it. FCM: token registration below activates
   only when HNZ_FCM_VAPID_PUBLIC_KEY is filled from Firebase Console
   (Project settings > Cloud Messaging > Web Push certificates);
   sending to closed apps still needs a server sender (Cloud
   Function / FCM HTTP v1 with a service-account secret) - a static
   GitHub Pages site cannot send push by itself. No fake push. */
(function(){
var HNZ_FCM_VAPID_PUBLIC_KEY='BKoSi2l5-QmG5FH9GfqJhLP55wOMvzeRsLip_D6yVMuTjw4c8acxcXSNWubioFdVlvMpMPaUD2w5igQ31v4oRZM'; /* PUBLIC VAPID key - safe in website code */
var DB='https://pdfhunterr-sathi-default-rtdb.asia-southeast1.firebasedatabase.app';
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function lang(){return ls('hnzLang')==='ne'?'ne':'en'}
function standalone(){return window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true||ls('hnzInstalled')==='1'}
function esc(x){return String(x||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function badge(n){try{if(n&&navigator.setAppBadge)navigator.setAppBadge(n);else if(!n&&navigator.clearAppBadge)navigator.clearAppBadge()}catch(e){}}
function style(){if(document.getElementById('hnzNewsAlertStyle'))return;var st=document.createElement('style');st.id='hnzNewsAlertStyle';
st.textContent='#hnzNewsBanner{position:fixed;left:10px;right:10px;top:calc(64px + env(safe-area-inset-top));z-index:9998;background:#c8102e;color:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:17px;line-height:1.4}#hnzNewsBanner b{display:block;font-size:18px;margin-bottom:4px}#hnzNewsBanner .row{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}#hnzNewsBanner button,#hnzNewsBanner a{min-height:48px;padding:10px 18px;border-radius:999px;border:0;background:#fff;color:#c8102e;font-weight:900;font-size:16px;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}#hnzNewsBanner .ghost{background:transparent;color:#fff;border:2px solid #fff}@media print{#hnzNewsBanner{display:none!important}}';
document.head.appendChild(st)}
function banner(html){style();var old=document.getElementById('hnzNewsBanner');if(old)old.remove();
var d=document.createElement('div');d.id='hnzNewsBanner';d.setAttribute('role','alert');d.innerHTML=html;document.body.appendChild(d);return d}
function sigOf(news,item){return (news.updated||'')+'|'+(item.date||'')+'|'+(item.title||'')}
function markSeen(sig){ls('hnzLastSeenNewsSig',sig);badge(0);var b=document.getElementById('hnzNewsBanner');if(b)b.remove()}
var lastItem=null,lastSig='';
function showNew(news,item,sig){
 lastItem=item;lastSig=sig;badge(1);
 if(ls('hnzDismissedNewsSig')===sig)return;
 var ne=lang()==='ne';
 var title=ne?(item.title_ne||item.title):item.title;
 var d=banner('<b>🔔 '+(ne?'नयाँ समाचार — Help Nepali NZ':'New news — Help Nepali NZ')+'</b>'+esc(title)+
  '<div class="row"><button type="button" id="hnzNewsRead">'+(ne?'समाचार पढ्नुहोस्':'Read news')+'</button>'+
  '<button type="button" class="ghost" id="hnzNewsDismiss">'+(ne?'पछि':'Later')+'</button></div>');
 d.querySelector('#hnzNewsRead').addEventListener('click',function(){markSeen(sig);location.href=item.link_url||'/#immigration-news'});
 d.querySelector('#hnzNewsDismiss').addEventListener('click',function(){ls('hnzDismissedNewsSig',sig);d.remove()});
 if('Notification' in window&&Notification.permission==='granted'&&ls('hnzNotifyOptIn')==='1'&&ls('hnzNotifiedNewsSig')!==sig){
  ls('hnzNotifiedNewsSig',sig);
  var opts={body:title,icon:'/icon-192.png?v=20261230feedback2',badge:'/icon-192.png?v=20261230feedback2',tag:'hnz-news',data:{url:item.link_url||'/#immigration-news'}};
  if(navigator.serviceWorker&&navigator.serviceWorker.ready)navigator.serviceWorker.ready.then(function(r){r.showNotification(ne?'🔔 नयाँ समाचार — Help Nepali NZ':'🔔 New news — Help Nepali NZ',opts)}).catch(function(){});
 }
}
function checkNews(){
 if(location.pathname.indexOf('admin')>-1)return;
 fetch('/news.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(news){
  var item=(news.items&&news.items[0])||{};if(!item.title)return;
  var sig=sigOf(news,item),seen=ls('hnzLastSeenNewsSig');
  if(!seen){ls('hnzLastSeenNewsSig',sig);return} /* first visit = baseline, no old-news spam */
  if(sig!==seen)showNew(news,item,sig);else badge(0);
 }).catch(function(){});
}
function promptEnable(){
 if(!('Notification' in window)||Notification.permission!=='default')return;
 if(!(standalone()||ls('hnzSubscribed')==='1'))return;
 var until=+(ls('hnzAlertPromptUntil')||0);if(Date.now()<until)return;
 var ne=lang()==='ne';
 var d=banner('<b>🔔 '+(ne?'समाचार सूचना चालु गर्नुहोस्':'Turn on news alerts')+'</b>'+
  (ne?'नयाँ immigration समाचार आउँदा तपाईंको फोनमा सूचना आउँछ। एक पटक थिच्नुहोस् र Allow गर्नुहोस्।':'Get a notification on this phone when new immigration news is posted. Tap once, then Allow.')+
  '<div class="row"><button type="button" id="hnzAlertYes">'+(ne?'🔔 सूचना चालु गर्नुहोस्':'🔔 Turn on alerts')+'</button>'+
  '<button type="button" class="ghost" id="hnzAlertNo">'+(ne?'पछि':'Later')+'</button></div>');
 d.querySelector('#hnzAlertYes').addEventListener('click',function(){d.remove();window.HNZEnableNewsAlerts(true)});
 d.querySelector('#hnzAlertNo').addEventListener('click',function(){ls('hnzAlertPromptUntil',String(Date.now()+7*24*3600*1000));d.remove()});
}
function registerFcm(){
 if(!HNZ_FCM_VAPID_PUBLIC_KEY)return; /* inactive until public VAPID key added */
 function load(src,cb){var sc=document.createElement('script');sc.src=src;sc.onload=cb;sc.onerror=function(){};document.head.appendChild(sc)}
 function go(){
  try{
   if(!firebase.apps.length)firebase.initializeApp({apiKey:window.__hnzFbKey||'',authDomain:'pdfhunterr-sathi.firebaseapp.com',databaseURL:DB,projectId:'pdfhunterr-sathi',messagingSenderId:'422427370911',appId:'1:422427370911:web:800eaed008a2f030ec09aa'});
   var messaging=firebase.messaging();
   navigator.serviceWorker.ready.then(function(reg){
    messaging.getToken({vapidKey:HNZ_FCM_VAPID_PUBLIC_KEY,serviceWorkerRegistration:reg}).then(function(token){
     if(!token)return;
     var done=false,off=null;off=firebase.auth().onAuthStateChanged(function(u){if(done)return;done=true;if(off)off();var save=function(uid){firebase.database().ref('helpnz/pushTokens/'+uid).set({uid:uid,token:token,t:Date.now(),lang:lang(),topics:['immigration','student','work','dependent','visitor']}).catch(function(){});};if(u)save(u.uid);else firebase.auth().signInAnonymously().then(function(r){save(r.user.uid);}).catch(function(){});});
    }).catch(function(){});
   });
   messaging.onMessage(function(payload){checkNews()});
  }catch(e){}
 }
 if(window.firebase&&firebase.messaging)go();
 else load('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',function(){
  load('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',function(){
   load('https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js',function(){
    load('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js',go)})})});
}
window.HNZEnableNewsAlerts=function(fromTap){
 if(!('Notification' in window)||!('serviceWorker' in navigator)){promptEnable();return}
 Notification.requestPermission().then(function(p){
  if(p==='granted'){
   ls('hnzNotifyOptIn','1');
   if(!ls('hnzNotifyTopics'))ls('hnzNotifyTopics',JSON.stringify(['student','work','dependent','visitor','rooms','jobs','immigration']));
   navigator.serviceWorker.ready.then(function(reg){
    if(reg.active)reg.active.postMessage({type:'HNZ_CHECK_UPDATES',topics:JSON.parse(ls('hnzNotifyTopics')||'[]'),baseline:true,lang:lang()});
    if('periodicSync' in reg)reg.periodicSync.register('hnz-check',{minInterval:12*60*60*1000}).catch(function(){});
    var ne=lang()==='ne';
    reg.showNotification(ne?'🔔 Help Nepali NZ सूचना चालु भयो':'🔔 Help Nepali NZ alerts on',
     {body:ne?'नयाँ समाचार आउँदा सूचना आउँछ।':'You will get a notification when new news is posted.',icon:'/icon-192.png?v=20261230feedback2',badge:'/icon-192.png?v=20261230feedback2',tag:'hnz-welcome',data:{url:'/#immigration-news'}}).catch(function(){});
   }).catch(function(){});
   registerFcm();checkNews();
  }else if(p==='default'){promptEnable()}
 }).catch(function(){});
};
window.addEventListener('appinstalled',function(){ls('hnzInstalled','1');setTimeout(promptEnable,800)});
document.addEventListener('DOMContentLoaded',function(){checkNews();setTimeout(promptEnable,1500)});
window.addEventListener('load',function(){checkNews();if('Notification' in window&&Notification.permission==='granted'&&ls('hnzNotifyOptIn')==='1')registerFcm()});
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkNews()});
setInterval(checkNews,15*60*1000);
if(navigator.serviceWorker&&navigator.serviceWorker.addEventListener)
 navigator.serviceWorker.addEventListener('message',function(e){if(e.data&&e.data.type==='HNZ_NEWS_NEW')checkNews()});
})();
/* Nepal news headlines menu 2026.12.30 */
(function(){try{if(document.querySelector('.hnz-drawer a[href="/#nepal-news"]'))return;var a=document.querySelector('.hnz-drawer a[href="/#immigration-news"]');if(!a)return;var n=document.createElement('a');n.href='/#nepal-news';n.innerHTML='🇳🇵 Nepal news headlines<small>30 main portals · daily</small>';a.after(n);}catch(e){}})();

/* pro4 professional 2026.12.30: dedupe, accessibility, speed */
(function(){function run(){
 document.querySelectorAll('#hnzWhatsAppShare,.hnz-trust,#hnzSubscribe').forEach(function(el,i,a){});
 ['hnzWhatsAppShare','hnzSubscribe'].forEach(function(id){var all=document.querySelectorAll('#'+id);all.forEach(function(el,i){if(i>0)el.remove()})});
 var trusts=document.querySelectorAll('.hnz-trust');trusts.forEach(function(el,i){if(i>0)el.remove()});
 document.querySelectorAll('a[target="_blank"]').forEach(function(a){a.rel='noopener noreferrer'});
 document.querySelectorAll('img:not([loading])').forEach(function(img,i){if(i>1)img.loading='lazy';img.decoding='async'});
 var main=document.querySelector('main');if(main&&!main.id)main.id='main';
 var ver=document.querySelector('.hnz-drawer-ver');if(ver)ver.textContent='v2026.12.30-pro4';
}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();})();
