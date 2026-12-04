/* Core enrollment only. Fetch public listings when a parent opens a class. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),page='programs';
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const programs=[['coastal-cruisers','Coastal Cruisers'],['big-kahunas','Big Kahunas'],['radical-rollers','Radical Rollers'],['level-1','Level 1'],['levels-2-3','Levels 2 & 3'],['surfin-ninjas','Surfin Ninjas'],['tumbling','Tumbling'],["advanced-tumbling","Advanced Tumbling"],["acro","Acro"],["level-4","Level 4"]];
const days=[['mon','Monday'],['tue','Tuesday'],['wed','Wednesday'],['thu','Thursday'],['fri','Friday'],['sat','Saturday']];
const desk='tel:+17605990871';
const api=window.CoastalClasses;
async function listings(){
 const rsp=await fetch(api.FEED,{credentials:'omit',mode:'cors',cache:'no-store',signal:AbortSignal.timeout(10000)});if(!rsp.ok)throw Error();
 const json=await rsp.json();if(!json.success||!json.rows?.length)throw Error();
 return json.rows.map(api.normalizeRow).filter(Boolean);
}
function schedule(p,day=''){return 'classschedules.html?program='+encodeURIComponent(p)+(day?'&day='+day:'')+'#'+p}
async function inline(host,p,day,es=false,age=null){
 const route=schedule(p,day);host.innerHTML=es?'Consultando horarios…':'Checking Jackrabbit…';
 try{
 const all=api.filterRows((await listings()).filter(r=>api.keyFor(r)===p&&(age===null||((r.minMonths===null||age*12+11>=r.minMonths)&&(r.maxMonths===null||age*12<=r.maxMonths)))));
 if(!host.isConnected)return;
 const rows=api.filterRows(all,{day});const shown=rows.length?rows:all;
 const open=r=>!!(r.registration&&!r.registration.waitlist&&r.openings>0);
 // Put immediately bookable classes first, retaining weekday/time order in each group.
 shown.sort((a,b)=>Number(open(b))-Number(open(a)));
 const line=r=>{
   const when=es?['lunes','martes','miércoles','jueves','viernes','sábado'][days.findIndex(x=>x[0]===r.days[0])]||r.dayLabel:r.dayLabel;
   const exact='classschedules.html?program='+encodeURIComponent(p)+'&day='+r.days[0]+'&slot='+encodeURIComponent(r.id);
   const actionable=!r.placement&&(r.registration?.waitlist||open(r));
   const cta=r.placement?(es?'Pedir evaluación':'Call for evaluation'):r.registration?.waitlist?(es?'Lista de espera':'Join waitlist'):open(r)?(es?'Inscribirse':'Register'):(es?'Ver opciones':'View options');
   const status=open(r)?r.openings+(es?(r.openings===1?' cupo':' cupos'):' open'):r.placement?(es?'Evaluación':'Placement required'):r.registration?.waitlist?(es?'Lista de espera':'Waitlist'):r.openings===0?(es?'Completa':'Full'):(es?'Consultar':'Check with desk');
   const href=actionable?r.registration.url:r.placement?desk:exact;
   const details=es?status:esc(r.ages)+' · '+status;
   return '<div class="time-row quick-choice" data-class-id="'+esc(r.id)+'"><a class="quick-facts" href="'+esc(exact)+'">'+esc(when)+' · '+esc(r.time)+'<small>'+details+'</small></a><a class="book-inline '+(actionable&&!r.registration.waitlist?'ready':'')+'" href="'+esc(href)+'" '+(actionable?'target="_blank" rel="noopener noreferrer"':'')+' aria-label="'+esc(cta+' · '+r.name+' · '+when+' '+r.time+(actionable?' · Jackrabbit':''))+'">'+cta+(actionable?' ↗':'')+'</a></div>'
 };
 host.innerHTML=(!rows.length&&day?(es?'Sin clases ese día. Otros días disponibles.':'No listings that day. Here are other days.'):'')+shown.map(line).join('')+(!shown.length?(es?'Consulta con recepción.':'No confirmed times for this selection. Check with the front desk.'):'');
 if(day&&rows.length&&!rows.some(open)&&all.some(open))host.insertAdjacentHTML('beforeend','<strong>'+(es?'Otro día con cupo':'Open on another day')+'</strong>'+line(all.find(open)));
 }catch{host.innerHTML=`<p>${es?'No se pudo verificar la disponibilidad.':'Couldn’t confirm openings.'} <a href="${route}">${es?'Ver horario':'Try the schedule'}</a></p>`}
}
if(page==='programs'){
 const day=$('#program-day');
 for(const [id] of programs){const card=document.getElementById(id),b=$('.card-body a.button',card);if(!b)continue;
 b.insertAdjacentHTML('beforebegin','<details class="peek"><summary>Times &amp; openings</summary><div class="peek-data" aria-live="polite"></div></details>');
 const d=$('.peek',card);if(id==='levels-2-3')$('summary',d).textContent='Times for placed gymnasts';const update=()=>{if(d.open){const slot=document.createElement('div');$('.peek-data',d).replaceChildren(slot);inline(slot,id,day.value)}}; d.ontoggle=update;day.addEventListener('change',update);$('#reset-filters')?.addEventListener('click',update)
 }
}

})();
