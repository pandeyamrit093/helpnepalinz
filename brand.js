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
  var opts={body:'You will get alerts for your chosen topics when the site/app checks for updates.',icon:'/icon-192.png',badge:'/icon-192.png',tag:'hnz-welcome',data:{url:'/'}};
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
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('/sw.js').then(function(r){
      reg=r;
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
  if(!document.getElementById('hnzWhatsAppShare')&&location.pathname.indexOf('admin')===-1){
    var a=document.createElement('a');a.id='hnzWhatsAppShare';
    a.href='https://wa.me/?text='+encodeURIComponent(document.title+'\n'+location.origin+location.pathname);
    a.target='_blank';a.rel='noopener';
    a.textContent='💬 Share on WhatsApp — help a Nepali friend';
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
