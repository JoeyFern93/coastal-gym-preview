/* Shared preview tools. Only explicit, anonymous demo choices are saved on this device. */
(() => {
'use strict';
const $=(s,r=document)=>r.querySelector(s), page=document.body.dataset.view, root=$('#main'), q=new URLSearchParams(location.search);
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const read=(k,d=[])=>{try{return JSON.parse(localStorage.getItem('cga-demo-2-'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('cga-demo-2-'+k,JSON.stringify(v));return true}catch{return false}};
const date=s=>new Date(s+'T12:00:00');
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const fmt=(s,opt={weekday:'short',month:'short',day:'numeric'})=>date(s).toLocaleDateString('en-US',opt);
const at=m=>`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')} ${m<720?'AM':'PM'}`;
const btn=(url,label,second=false)=>`<a class="button${second?' secondary':''}" href="${esc(url)}">${label}</a>`;
const out=(url,label)=>`<a class="button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const select=(id,title,opts,val='')=>`<label class="co-field">${title}<select id="${id}">${opts.map(([v,t])=>`<option value="${esc(v)}"${String(v)===String(val)?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const hero=(k,h,copy,img,actions='',tag='')=>`<section class="wrap co-hero"><div><p class="eyebrow">${k}</p><h1>${h}</h1><p class="lede">${copy}</p>${actions?' <div class="actions">'+actions+'</div>':''}</div><div class="co-photo"><img src="${typeof img==='number'?'assets/program-'+img:img}.webp" alt="" width="1042" height="622" fetchpriority="high">${tag?'<span>'+tag+'</span>':''}</div></section>`;
const desk='tel:+17605990871',email='mailto:info@coastalgym.com',portal='https://app.jackrabbitclass.com/jr3.0/ParentPortal/Login?orgId=522598';
const programs=[['coastal-cruisers','Coastal Cruisers'],['big-kahunas','Big Kahunas'],['radical-rollers','Radical Rollers'],['level-1','Level 1'],['levels-2-3','Levels 2 & 3'],['surfin-ninjas','Surfin Ninjas'],['tumbling','Tumbling'],["advanced-tumbling","Advanced Tumbling"],["acro","Acro"],["level-4","Level 4"]];
const days=[['mon','Monday'],['tue','Tuesday'],['wed','Wednesday'],['thu','Thursday'],['fri','Friday'],['sat','Saturday']];
const pName=k=>programs.find(x=>x[0]===k)?.[1]||'Class';
const kinds={camp:'Camp',open:'Open Gym',clinic:'Skill clinic',night:'Kids Night In',show:'Showcase',closure:'Closure',team:'Team',notice:'Announcement'};
const types={
little:['open','Little Surfers Open Gym',1,6,660,720,2,'A parent stays on the floor to supervise. Explore the soft mats and low equipment together.','Bring water and wear clothes that are easy to move in.'],
friday:['open','Friday night open gym',6,18,1110,1170,7,'Practice familiar skills at your own pace. Ask the floor coach which stations are open.','Check in with the front desk before heading onto the floor.'],
half:['camp','Winter break • half day',5,12,540,720,3,'Start with a warm-up, rotate through gymnastics stations and meet back for a group game.','Pack a snack, a water bottle and a labeled bag. Pick up at noon.'],
full:['camp','Winter break • full day',5,12,540,900,5,'Join the morning rotations, then stay for lunch, a craft and afternoon team challenges.','Bring a lunch, snacks and water. Pick up at 3 PM.'],
clinic:['clinic','Cartwheel clinic',5,10,780,840,4,'Build confidence going sideways with hand placement, shapes and a controlled finish. Beginner friendly.','Wear fitted athletic clothes and tie back long hair.'],
bars:['clinic','Bars & back hip circles',7,13,870,930,5,'For gymnasts already comfortable in front support. Ask a coach about readiness before signing up.','Check the skill requirement with the front desk.'],
night:['night','Kids Night In',5,12,1050,1230,2,'An evening of games, obstacle courses and time with friends.','Confirm drop-off, snacks and pickup arrangements with the desk.'],
show:['show','Holiday showcase',1,99,900,1020,6,'Cheer on the gymnasts and see what they’ve been practicing. Spectators are welcome in this example.','Ask the front desk about seating and athlete arrival times.'],
closed:['closure','Regular classes closed',0,99,0,0,1,'No regular classes on this sample date. Always confirm closures with Coastal before you drive over.','Check with your coach about any separate team schedule.'],
team:['team','Team evaluation day',5,18,600,690,7,'Explore Xcel and Development Program placement. Coach confirmation is required.','A parent or guardian should contact the gym before attending.'],
summer:['camp','Summer camp • full day',5,12,540,900,3,'Spend a school-free day exploring the gym, practicing skills and playing group games.','Pack lunch, snacks, water and a change of clothes.'],
};
const slots=[['2026-12-09','little',5],['2026-12-11','closed','notice'],['2026-12-12','closed','notice'],['2026-12-13','closed','notice'],['2026-12-16','little',3],['2026-12-18','friday',0],['2026-12-19','clinic',2],['2026-12-19','night',6],['2026-12-21','half',4],['2026-12-21','full',0],['2026-12-22','full',3],['2026-12-23','half',8],['2026-12-24','closed','notice'],['2026-12-25','closed','notice'],['2026-12-26','closed','notice'],['2026-12-28','full',5],['2026-12-29','half',0],['2026-12-30','full',7],['2026-12-31','closed','notice'],['2027-01-01','closed','notice'],['2027-01-02','closed','notice'],['2027-01-03','closed','notice'],['2027-01-06','little',6],['2027-01-08','friday',4],['2027-01-09','bars','desk'],['2027-01-16','clinic',6],['2027-01-23','night',0],['2027-05-08','team','desk'],['2027-06-14','summer','soon'],['2027-06-15','summer','soon']];
// A rolling example schedule for dates beyond the seasonal samples.
for(let i=1;i<=56;i++){
 const d=new Date(today+'T12:00:00');d.setDate(d.getDate()+i);
 const ds=iso(d);if(ds<'2027-01-04'||slots.some(x=>x[0]===ds))continue;
 const key=({3:'little',5:'friday',6:'clinic'})[d.getDay()];
 if(key)slots.push([ds,key,1+(i%7)]);
}
const events=slots.map(([day,key,seats])=>{const [type,name,min,max,start,end,pic,body,prep]=types[key];return {id:key+'-'+day,day,type,name,min,max,start,end,pic,body,prep,seats}});
const staff=read('post',null);
if(staff&&staff.day>=today&&['notice','closure','clinic','camp','open'].includes(staff.type)&&/^\d{4}-\d\d-\d\d$/.test(staff.day))events.push({...staff,id:'desk',pic:3,seats:['notice','closure'].includes(staff.type)?'notice':'desk',prep:'Review the details with Coastal before attending.'});
events.sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
const timing=e=>e.end?at(e.start)+' – '+at(e.end):'All day';
const ages=e=>e.max===99?(e.min>1?'Ages '+e.min+'+':'All ages'):e.min===1?'6 & under':'Ages '+e.min+'–'+e.max;
const state=e=>e.seats==='notice'?'Notice':e.seats==='desk'?'Ask the desk':e.seats==='soon'?'Opens later':e.seats===0?'Full':e.seats+' open';
const stamp=e=>`<span class="date-tile"><small>${fmt(e.day,{month:'short'})}</small>${date(e.day).getDate()}</span>`;
const upcoming=events.filter(e=>e.day>=today);
if($('#upcoming'))$('#upcoming').innerHTML=(staff&&upcoming.some(e=>e.id==='desk')?[upcoming.find(e=>e.id==='desk'),...upcoming.filter(e=>e.id!=='desk')]:upcoming).filter((e,i,arr)=>e.type!=='closure'||arr[i-1]?.type!=='closure').slice(0,3).map(e=>`<a href="events.html?event=${e.id}">${stamp(e)}<span><strong>${esc(e.name)}</strong><small>${fmt(e.day,{weekday:'long'})} · ${timing(e)}</small></span></a>`).join('')||btn('events.html','Explore camps and events');
const nav=$('.nav-more');
document.addEventListener('click',e=>{if(nav&&!nav.contains(e.target))nav.open=false});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.open){nav.open=false;nav.querySelector('summary').focus()}});
function modal(html){
 let d=$('#co-dialog');if(!d){d=document.createElement('dialog');d.id='co-dialog';d.setAttribute('aria-labelledby','dialog-title');document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)d.close()})}
 d.innerHTML=`<div class="co-inside"><button class="x-close" aria-label="Close" type="button">×</button>${html}</div>`;
 $('.x-close',d).onclick=()=>d.close();if(!d.open)d.showModal();d.scrollTop=0;return d;
}
function download(text,name,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function share(button,url){try{await navigator.clipboard.writeText(url);button.textContent='Link copied'}catch{const field=document.createElement('input');field.value=url;field.readOnly=true;button.replaceWith(field);field.select()}}
function demand(p,day){
 const d=modal(`<p class="eyebrow">Schedule preferences</p><h2 id="dialog-title">When would work better?</h2><p>Try an anonymous request in this preview. It stays on this device and won’t enroll you, add you to a waitlist or contact the gym.</p><form id="pref" class="stack">${select('pref-p','Program',programs,p)}${select('pref-d','Preferred day',days,day)}${select('pref-t','Start time',[['morning','Before noon'],['early','Noon to 4 PM'],['late','4 PM or later']],'late')}${select('pref-start','I’m looking to start',[['now','As soon as possible'],['later','Later this season']])}<button class="button">Save demo preference</button></form>`);
 $('#pref').onsubmit=e=>{e.preventDefault();const key=['p','d','t','start'].map(k=>$('#pref-'+k).value).join('|');const prefs=new Set(read('prefs'));prefs.add(key);
 const ok=write('prefs',[...prefs]);document.dispatchEvent(new Event('preferences-changed'));modal(`<p class="eyebrow">On this device</p><h2 id="dialog-title">${ok?'Preference saved':'Storage unavailable'}</h2><p>${esc(pName($('#pref-p').value))} · ${esc($('#pref-d').selectedOptions[0].text)} · ${esc($('#pref-t').selectedOptions[0].text)}. For a future start or placement, speak with the front desk.</p><div class="actions">${btn('operations.html#requests','See the staff demo')}${btn('visit.html#contact','Contact options',true)}</div>`)};
}
function offer(grid,p,day,rows){
 let box=$('#offer');if(!box){box=document.createElement('div');box.id='offer';grid.before(box)}
 box.hidden=p==='levels-2-3';const none=p&&day&&!rows.some(r=>r.registration&&!r.registration.waitlist&&r.openings>0);
 box.innerHTML=`<div><strong>${none?'Need another option?':'Can’t find a time that works?'}</strong> <span>${none?'Try another day or tell us what would help.':'Choose a preferred day or a later start.'}</span></div>${none?'<button class="co-link" id="see-other">See all days</button>':''}<button class="co-link" id="ask-time">Suggest a time</button>`;
 $('#ask-time').onclick=()=>demand(p,day);if(none)$('#see-other').onclick=()=>$('#show-all-days').click()
}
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
   return '<div class="time-row quick-choice" data-class-id="'+esc(r.id)+'"><a class="quick-facts" href="'+esc(exact)+'">'+esc(when)+' · '+esc(r.time)+'<small>'+details+'</small></a><a class="book-inline '+(actionable&&!r.registration.waitlist?'ready':'')+'" href="'+esc(href)+'" '+(actionable?'target="_blank" rel="noopener noreferrer"':'')+' aria-label="'+esc(cta+' · '+r.name+' · '+when+' '+r.time+(actionable?' · Jackrabbit':''))+'">'+cta+'</a></div>'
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
window.CoastalDemo={$,root,q,page,esc,read,write,iso,date,today,fmt,at,btn,out,select,hero,desk,email,portal,programs,days,pName,kinds,events,upcoming,timing,ages,state,stamp,modal,download,share,demand,offer,inline,schedule,listings};
})();
