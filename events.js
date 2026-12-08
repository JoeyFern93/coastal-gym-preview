(() => {
'use strict';
const {$,root,q,page,esc,read,write,iso,date,today,fmt,at,btn,select,hero,kinds,events,upcoming,timing,ages,state,stamp,modal,download,share}=CoastalDemo;
const {count,review,list,changing}=Practice;
const inventory=new Map(events.map(e=>[e.id,e.seats]));
function recount(){for(const e of events){const max=inventory.get(e.id);if(typeof max==='number')e.seats=Math.max(0,max-count(e.id))}}
recount();
const calendar=page==='calendar',saved=new Set(read('saved'));
let month=(q.get('month')||'').match(/^20\d\d-(0[1-9]|1[012])$/)?.[0]||(upcoming[0]?.day||today).slice(0,7);
const typeOpts=[['','All activities'],...Object.entries(kinds)];
// Browsing ranges overlap individual event rules. An exact age always takes priority.
const bands=[['under-5','Under 5',1,4],['5-12','Ages 5–12',5,12],['13-plus','Ages 13+',13,18]];
const bandFor=n=>bands.find(([, ,lo,hi])=>n>=lo&&n<=hi);
const initialAge=q.get('age')||'';
let exact=/^(?:[1-9]|1[0-8])$/.test(initialAge)?initialAge:'';
const initialBand=exact?bandFor(+exact)[0]:bands.find(b=>b[0]===initialAge)?.[0]||'';
root.innerHTML=hero(calendar?'Family calendar':'Beyond weekly classes',calendar?'Your month <span>at Coastal.</span>':'Camps &amp; <span>events.</span>',calendar?'Check gym closures, find special events and keep the days you’ve saved together.':'Find a school-break camp, a little extra practice or a Friday night on the gym floor.',calendar?6:3,calendar?btn('events.html','Find an event',true):btn('#find','Find dates')+btn('parties.html','Birthday parties',true),calendar?'Plan ahead':'Vista, California')+
`<section class="wrap co-space" id="find"><div class="demo-line">Dates, prices and openings below are examples. <a href="https://app.jackrabbitclass.com/eventcalendar.asp?orgid=522598" rel="noopener noreferrer" target="_blank">See Coastal’s live Jackrabbit calendar</a> for actual openings.</div>
<div id="event-bookings" class="co-box saved-bookings" hidden></div><div class="event-controls">${select('activity','Activity',typeOpts,q.get('type'))}${select('age','Age group',[['','Any age'],...bands],initialBand)}
${calendar?'':`<label class="co-field">From<input type="date" id="from" min="${today}"></label><label class="co-field">Through<input type="date" id="to" min="${today}"></label>`}
<label class="co-check"><input type="checkbox" id="open">Open only</label><label class="co-check"><input type="checkbox" id="saved">Saved <span id="kept"></span></label><button class="co-link" id="clear">Reset</button></div>
<div id="age-help" hidden></div>
<div class="co-row topics" id="quick">${(calendar?['closure','camp','team','open']:['camp','open','clinic','night','show']).map(k=>`<button data-quick="${k}">${kinds[k]}</button>`).join('')}${calendar?'':'<button data-quick="closure">Closures</button>'}</div>
<div id="camp-length" hidden></div><div id="month"></div><div class="co-row result-title"><h2 id="matches" aria-live="polite"></h2><a class="text-link" href="${calendar?'events':'calendar'}.html" id="switch">${calendar?'All dates':'Month view'}</a></div>
<div id="results"></div><p class="co-note">Saved dates stay in this browser. Always confirm times with the gym. All times are Pacific.</p></section>`;
const jumpTo=location.hash;
if(jumpTo==='#choose')requestAnimationFrame(()=>$('#find').scrollIntoView());
const activity=$('#activity'),age=$('#age'),from=$('#from'),to=$('#to'),open=$('#open'),favorite=$('#saved');
if(from){from.value=q.get('from')||'';to.value=q.get('to')||''}
favorite.checked=q.get('saved')==='1';open.checked=q.get('open')==='1';
const lengthBox=$('#camp-length');lengthBox.innerHTML=select('length','Length of camp',[['','Half or full day'],['half','Half day'],['full','Full day']],q.get('length'));
const duration=$('#length');duration.onchange=()=>{activity.value='camp';render()};
function matchesAge(e){
 if(exact)return +exact>=e.min&&+exact<=e.max;
 const band=bands.find(b=>b[0]===age.value);
 return !band||e.min<=band[3]&&e.max>=band[2];
}
function ageHelp(){
 const box=$('#age-help'),band=bands.find(b=>b[0]===age.value);
 box.hidden=!band;
 if(!band){box.replaceChildren();return}
 const [,label,lo,hi]=band;
 const relevant=upcoming.filter(e=>(!activity.value||activity.value===e.type)&&e.min<=hi&&e.max>=lo);
 const mixed=relevant.some(e=>e.min>lo||e.max<hi);
 const refine=mixed||exact;
 const younger=lo===1;
 box.hidden=!refine&&!younger;
 const chips=Array.from({length:hi-lo+1},(_,i)=>String(i+lo));
 const expanded=exact||box.querySelector('details[open]')&&box.dataset.band===age.value;
 box.dataset.band=age.value;
 const html=(refine?'<details'+(expanded?' open':'')+'><summary>'+(exact?'Age '+exact+' on event day · Change age':'Some activities have age limits. <u>Pick an exact age</u>')+'</summary><div class="co-row topics age-picks" role="group" aria-label="Filter by age on the event date"><strong>Age on event day</strong>'+['',...chips].map(n=>`<button type="button" data-years="${n}" aria-label="${n?'Age '+n:'All in '+label}" aria-pressed="${n===exact}">${n||'All'}</button>`).join('')+'</div></details>':'')+
 (younger?'<div class="young-options"><strong>Little Surfers Open Gym</strong> is for ages 6 and under with a parent on the floor. <span>Looking for a weekly class?</span> <a href="programs.html#coastal-cruisers">Parent &amp; Me</a> or <a href="programs.html#big-kahunas">Preschool</a></div>':'');
 if(box.innerHTML!==html)box.innerHTML=html;
}
age.onchange=()=>{exact=''};
function include(e){
 if(!calendar&&age.value&&!activity.value&&!favorite.checked&&e.type==='closure')return false;
 return (activity.value!=='camp'||!duration.value||(duration.value==='half'?e.end-e.start<=240:e.end-e.start>240))&&(!activity.value||e.type===activity.value)&&matchesAge(e)&&(!open.checked||e.seats>0)&&(!favorite.checked||saved.has(e.id))&&(!from?.value||e.day>=from.value)&&(!to?.value||e.day<=to.value)}
const preserve=()=>{const s=new URLSearchParams();for(const [k,v] of Object.entries({type:activity.value,length:activity.value==='camp'?duration.value:'',age:exact||age.value,from:from?.value,to:to?.value,open:open.checked?'1':'',saved:favorite.checked?'1':'',month:calendar?month:''}))if(v)s.set(k,v);history.replaceState(null,'',location.pathname+(s.size?'?'+s:'')+(changing('event')?(s.size?'&':'?')+'change='+changing('event').id:''));$('#switch').href=(calendar?'events':'calendar')+'.html?'+s+(changing('event')?'&change='+changing('event').id:'')};
function cost(e){return {open:10,night:40,clinic:30,camp:e.end-e.start>220?85:50,team:0,show:15}[e.type]??0}
function card(e){return `<article class="event-item k-${e.type}" id="date-${e.id}"><div class="ev-img"><img alt="" src="assets/program-${e.pic}.webp" loading="lazy">${stamp(e)}</div><div class="ev-copy"><div class="ev-kind">Sample · ${kinds[e.type]} · ${fmt(e.day,{weekday:'long',month:'short',day:'numeric'})}</div><h3><button data-show="${e.id}">${esc(e.name)}</button></h3><p>${timing(e)}${e.seats==='notice'?'':' &nbsp; · &nbsp; '+ages(e)+' · $'+cost(e)+' per child'}</p><small class="visit-tip">${e.type==='open'&&e.min===1?'Parent stays on the floor':e.type==='camp'?'Pick up at '+at(e.end):e.type==='clinic'?'Check required skills':''}</small></div><div class="ev-action"><span class="ev-status ${e.seats>0?'available':''}">${state(e)}</span><button class="co-link" data-show="${e.id}">View details</button></div><button class="bookmark" data-save="${e.id}" aria-label="${saved.has(e.id)?'Unsave':'Save'} ${esc(e.name)}" aria-pressed="${saved.has(e.id)}"><svg viewBox="0 0 24 24" width="21" height="21" fill="${saved.has(e.id)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z"/></svg></button></article>`}
function drawMonth(rows){
 const first=date(month+'-01'),end=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 const change=(d)=>{first.setMonth(first.getMonth()+d);month=iso(first).slice(0,7);render()};
 $('#month').innerHTML=`<div class="co-row cal-top"><button class="co-link" id="prev" aria-label="Previous month">Prev</button><h2>${fmt(month+'-01',{month:'long',year:'numeric'})}</h2><button class="co-link" id="next" aria-label="Next month">Next</button></div><div class="month-grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>'<b>'+x+'</b>').join('')}${'<span></span>'.repeat(first.getDay())}${Array.from({length:end},(_,i)=>{const ds=month+'-'+String(i+1).padStart(2,'0'),matches=rows.filter(e=>e.day===ds);return matches.length?`<button data-goto="${matches[0].id}" aria-label="${fmt(ds)}, ${matches.length} events" class="k-${matches[0].type}">${i+1}<small>${kinds[matches[0].type]}${matches.length>1?' +'+(matches.length-1):''}</small></button>`:`<span>${i+1}</span>`}).join('')}</div>`;
 $('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
}
function render(){
 const box=$('#event-bookings');box.hidden=!Practice.rows().some(r=>r.kind==='event');
 box.innerHTML='<h3>'+(changing('event')?'Pick a replacement session':'Your practice bookings')+'</h3>'+list('event');
 ageHelp();lengthBox.hidden=activity.value!=='camp';preserve();$('#kept').textContent='('+saved.size+')';
 document.querySelectorAll('[data-quick]').forEach(b=>{
  const k=b.dataset.quick, active=k===activity.value;
  b.setAttribute('aria-pressed',active);
  b.hidden=!active&&!upcoming.some(e=>e.type===k&&matchesAge(e));
 });
 const all=upcoming.filter(include),rows=calendar?all.filter(e=>e.day.startsWith(month)):all;
 if(calendar)drawMonth(rows);
 $('#matches').textContent=rows.length+' '+(rows.length===1?'date':'dates')+(calendar?' this month':' to explore')+(exact?' · age '+exact:'');
 const recoverAge=age.value&&activity.value&&!favorite.checked&&!upcoming.some(e=>e.type===activity.value&&matchesAge(e));
 const later=all.find(e=>e.day.slice(0,7)>month)||all[0];
 $('#results').innerHTML=rows.length?rows.map(card).join(''):`<div class="co-box"><h3>${from?.value&&to?.value&&from.value>to.value?'Choose an end date after the start date.':favorite.checked&&!saved.size?'Save a date using the bookmark.':'No dates match those choices.'}</h3><p>${calendar&&later?'There are matching dates in another month.':recoverAge?'Keep your age selection and see which other activities fit.':'Try a different age, activity or date range.'}</p>${calendar&&later?`<button class="button" data-month="${later.day.slice(0,7)}">Show ${fmt(later.day,{month:'long',year:'numeric'})}</button>`:recoverAge?'<button class="button" data-other>See other activities</button>':'<button class="button" data-reset>Show all dates</button>'}</div>`;
}
function reset(){exact='';duration.value='';activity.value='';age.value='';favorite.checked=open.checked=false;if(from)from.value=to.value='';month=(upcoming[0]?.day||today).slice(0,7);render()}
function save(id){saved.has(id)?saved.delete(id):saved.add(id);if(!write('saved',[...saved]))$('#kept').textContent='Storage blocked';render()}
function ics(e){
 const dt=e.day.replaceAll('-',''),time=t=>String(Math.floor(t/60)).padStart(2,'0')+String(t%60).padStart(2,'0')+'00';
 const dtString=(k,t)=>e.end?k+';TZID=America/Los_Angeles:'+dt+'T'+time(t):k+';VALUE=DATE:'+dt;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Coastal//Sample//EN','BEGIN:VEVENT','UID:'+e.id+'@coastal-preview','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',dtString('DTSTART',e.start),...(e.end?[dtString('DTEND',e.end)]:[]),'SUMMARY:PREVIEW ONLY - '+e.name.replace(/[\\;,\r\n]/g,' '),'DESCRIPTION:Sample only. No reservation. Confirm with Coastal.','END:VEVENT','END:VCALENDAR',''];download(lines.join('\r\n'),e.id+'-sample.ics','text/calendar')
}
function detail(e){
 const other=upcoming.filter(x=>x.type===e.type&&x.min===e.min&&x.max===e.max&&x.seats>0&&x.id!==e.id&&(!duration.value||activity.value!=='camp'||(duration.value==='half'?x.end-x.start<=240:x.end-x.start>240))&&matchesAge(x)).sort((a,b)=>Number(b.end-b.start===e.end-e.start)-Number(a.end-a.start===e.end-e.start)||Math.abs(date(a.day)-date(e.day))-Math.abs(date(b.day)-date(e.day)))[0];
 const d=modal(`<p class="eyebrow">${kinds[e.type]} · Sample listing</p><h2 id="dialog-title">${esc(e.name)}</h2><p><strong>${fmt(e.day,{dateStyle:'full'})}<br>${timing(e)} · ${ages(e)} · ${state(e)}</strong></p><p>${esc(e.body)}</p><p>${esc(e.prep)}</p><div class="demo-line">${e.seats==='notice'?'Information only. No registration.':e.seats==='soon'?'Registration hasn’t opened. Save this date for later.':e.seats===0?'This session is full. Check another date or ask the desk about a waitlist.':e.seats==='desk'?'Please contact the front desk before attending.':'Practice booking · $'+cost(e)+' per child. No payment or personal details needed.'}</div>
 ${other?`<button class="time-row" data-show="${other.id}">${e.seats===0?'Try instead':'Another option'} · ${esc(other.name)} · ${fmt(other.day)} · ${timing(other)} <b>${other.seats} open</b></button>`:''}
 <div class="actions">${e.seats>0?'<button class="button" id="review-event">Choose spots</button>':e.type==='team'?btn('team.html#join','Team evaluation'):btn('visit.html#contact','Front desk')}<button class="button secondary" id="keep">${saved.has(e.id)?'Remove from saved':'Save date'}</button></div><div class="co-row"><button class="co-link" id="ics">Download sample .ics</button>${e.id==='desk'?'':'<button class="co-link" id="share-date">Copy event link</button>'}</div>`);
 $('#keep').onclick=()=>{save(e.id);$('#keep').textContent=saved.has(e.id)?'Remove from saved':'Save date'};
 $('#ics').onclick=()=>ics(e);
 if($('#share-date'))$('#share-date').onclick=ev=>share(ev.target,new URL('events.html?event='+e.id,location.href).href);
 if($('#review-event'))$('#review-event').onclick=()=>{
  const d=modal(`<p class="eyebrow">Practice booking</p><h2 id="dialog-title">${esc(e.name)}</h2><p>${fmt(e.day,{dateStyle:'full'})} · ${timing(e)}<br>${ages(e)} · ${e.seats} open</p>
   ${select('children','How many gymnasts?',Array.from({length:Math.min(4,e.seats)},(_,i)=>[i+1,String(i+1)]))}
   <div id="guest-ages"></div><div id="total" aria-live="polite"></div><div class="actions"><button id="review-spots" class="button">Review booking</button><button class="co-link" data-show="${e.id}">Back to details</button></div>`);
  const qty=()=>+$('#children').value;const previous=changing('event');if(previous)$('#children').value=String(Math.min(e.seats,4,previous.count));
  const price=()=>{
    const agesChosen=[...d.querySelectorAll('#guest-ages select')].map(s=>s.value);
    const invalid=agesChosen.find(v=>v&&(+v<e.min||+v>e.max));
    const eligible=!invalid&&agesChosen.every(Boolean);
    $('#total').innerHTML=eligible?'<p><b>$'+cost(e)*qty()+' sample total</b> · $'+cost(e)+' per child</p>':!invalid?'<p>Choose each gymnast’s age on the event date.</p>':'<p class="demo-line">This event is for '+ages(e)+'. Choose a different activity for this age.</p><button class="co-link" id="other-age">See options for this age</button>';
    $('#review-spots').disabled=!eligible;
    if(invalid)$('#other-age').onclick=()=>{d.close();reset();exact=invalid;age.value=bandFor(+invalid)[0];render();$('#age-help').scrollIntoView()};};
  const change=()=>{const prev=[...d.querySelectorAll('#guest-ages select')].map(s=>s.value);$('#guest-ages').innerHTML=Array.from({length:qty()},(_,i)=>select('guest'+i,'Age of gymnast '+(i+1),[['','Choose age'],...Array.from({length:18},(_,n)=>[n+1,(n+1)+(n?' years':' year')])],prev[i]??(i===0?exact:'' ))).join('');price()};
  $('#children').onchange=change;$('#guest-ages').onchange=price;change();
  $('#review-spots').onclick=()=>{const n=qty(),r={kind:'event',event:e.id,day:e.day,start:e.start,end:e.end,count:n,label:e.name,note:n+' '+(n===1?'gymnast':'gymnasts')+' · $'+n*cost(e)+' sample total',cost:n*cost(e),prep:e.prep+(e.type==='open'&&e.min===1?' A parent must stay on the floor.':'')};
   review(r,'<p>'+esc(e.prep)+'</p>',()=>inventory.get(e.id)-count(e.id)>=n)};
 };
}
document.addEventListener('sample-bookings',()=>{recount();render()});
document.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;const a=t.dataset;
 if('years' in a){
  exact=a.years;render();$('#age-help [aria-pressed="true"]')?.focus({preventScroll:true});
 }
 if('other' in a){activity.value='';duration.value='';render();$('#matches').scrollIntoView({block:'center'})}
 if(a.quick){activity.value=activity.value===a.quick?'':a.quick;render()}
 if(a.show){const e=events.find(x=>x.id===a.show);if(e)detail(e)}
 if(a.save){save(a.save);document.querySelector('[data-save="'+a.save+'"]')?.focus({preventScroll:true})}
 if(a.goto){const card=$('#date-'+a.goto);card.scrollIntoView({block:'center'});$('button',card).focus({preventScroll:true})}
 if(a.month){month=a.month;render()}if('reset'in a)reset()
});
$('.event-controls').onchange=render;$('#clear').onclick=reset;
if(changing('event')&&!activity.value){activity.value=upcoming.find(x=>x.id===changing('event').event)?.type||'';}
const initial=upcoming.find(e=>e.id===q.get('event'));render();if(initial)detail(initial);else if(['#find','#quick'].includes(jumpTo))requestAnimationFrame(()=>$('#find').scrollIntoView());
})();
