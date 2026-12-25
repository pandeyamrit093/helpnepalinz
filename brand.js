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
  var t=e.target.closest?e.target.closest('#installBtn,#installTopLink,#notifyBell,#notifyOnBtn,#notifyOffBtn'):null;
  if(!t)return;
  if(t.id==='installBtn'||t.id==='installTopLink'){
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
/* Top menu dropdowns v2026.12.26-topmenu */
(function(){
function closeAll(except){
 document.querySelectorAll('.tm-btn[aria-expanded="true"]').forEach(function(b){
  if(b!==except){b.setAttribute('aria-expanded','false');var p=document.getElementById(b.getAttribute('aria-controls'));if(p)p.hidden=true;}
 });
}
document.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('.tm-btn'):null;
 if(b){
  var p=document.getElementById(b.getAttribute('aria-controls'));
  var open=b.getAttribute('aria-expanded')==='true';
  closeAll(b);
  b.setAttribute('aria-expanded',open?'false':'true');
  if(p)p.hidden=open;
  return;
 }
 if(!e.target.closest||!e.target.closest('.topmenu'))closeAll(null);
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeAll(null)});
})();
