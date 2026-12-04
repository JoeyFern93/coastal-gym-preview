(() => {
'use strict';
const {$,root,q,page,esc,read,write,iso,date,today,fmt,at,btn,select,hero,kinds,events,upcoming,timing,ages,state,stamp,modal,download,share}=CoastalDemo;
const calendar=page==='calendar',saved=new Set(read('saved'));
let month=(q.get('month')||'').match(/^20\d\d-(0[1-9]|1[012])$/)?.[0]||(upcoming[0]?.day||today).slice(0,7);
const typeOpts=[['','All activities'],...Object.entries(kinds)];
root.innerHTML=hero(calendar?'Family calendar':'Beyond weekly classes',calendar?'Your month <span>at Coastal.</span>':'Camps &amp; <span>events.</span>',calendar?'Check gym closures, find special events and keep the days you’ve saved together.':'Find a school-break camp, a little extra practice or a Friday night on the gym floor.',calendar?6:3,calendar?btn('events.html','Find an event',true):btn('calendar.html','Family calendar',true)+btn('parties.html','Birthday parties',true),calendar?'Plan ahead':'Vista, California')+
`<section class="wrap co-space" id="find"><div class="demo-line">Preview dates and openings are examples. No bookings are made here.</div>
<div class="event-controls">${select('activity','Activity',typeOpts,q.get('type'))}${select('age','Age',[['','Any age'],...Array.from({length:18},(_,i)=>[i+1,(i+1)+(i?' years':' year')])],q.get('age'))}
${calendar?'':`<label class="co-field">From<input type="date" id="from" min="${today}"></label><label class="co-field">Through<input type="date" id="to" min="${today}"></label>`}
<label class="co-check"><input type="checkbox" id="open">Open only</label><label class="co-check"><input type="checkbox" id="saved">Saved <span id="kept"></span></label><button class="co-link" id="clear">Reset</button></div>
<div class="co-row topics" id="quick">${(calendar?['closure','camp','team','open']:['camp','open','clinic','night','show']).map(k=>`<button data-quick="${k}">${kinds[k]}</button>`).join('')}${calendar?'':'<button data-quick="closure">Closures</button>'}</div>
<div id="camp-length" hidden></div><div id="month"></div><div class="co-row result-title"><h2 id="matches" aria-live="polite"></h2><a class="text-link" href="${calendar?'events':'calendar'}.html" id="switch">${calendar?'All dates':'Month view'} ↗</a></div>
<div id="results"></div><p class="co-note">Saved dates stay in this browser. Always confirm times with the gym. All times are Pacific.</p></section>`;
const activity=$('#activity'),age=$('#age'),from=$('#from'),to=$('#to'),open=$('#open'),favorite=$('#saved');
if(from){from.value=q.get('from')||'';to.value=q.get('to')||''}
favorite.checked=q.get('saved')==='1';open.checked=q.get('open')==='1';
const lengthBox=$('#camp-length');lengthBox.innerHTML=select('length','Length of camp',[['','Half or full day'],['half','Half day'],['full','Full day']],q.get('length'));
const duration=$('#length');duration.onchange=()=>{activity.value='camp';render()};
function include(e){return (activity.value!=='camp'||!duration.value||(duration.value==='half'?e.end-e.start<=240:e.end-e.start>240))&&(!activity.value||e.type===activity.value)&&(!age.value||(+age.value>=e.min&&+age.value<=e.max))&&(!open.checked||e.seats>0)&&(!favorite.checked||saved.has(e.id))&&(!from?.value||e.day>=from.value)&&(!to?.value||e.day<=to.value)}
const preserve=()=>{const s=new URLSearchParams();for(const [k,v] of Object.entries({type:activity.value,length:activity.value==='camp'?duration.value:'',age:age.value,from:from?.value,to:to?.value,open:open.checked?'1':'',saved:favorite.checked?'1':'',month:calendar?month:''}))if(v)s.set(k,v);history.replaceState(null,'',location.pathname+(s.size?'?'+s:''));$('#switch').href=(calendar?'events':'calendar')+'.html?'+s};
function card(e){return `<article class="event-item k-${e.type}" id="date-${e.id}"><div class="ev-img"><img alt="" src="assets/program-${e.pic}.webp" loading="lazy">${stamp(e)}</div><div class="ev-copy"><div class="ev-kind">${kinds[e.type]} · ${fmt(e.day,{weekday:'long',month:'short',day:'numeric'})}</div><h3><button data-show="${e.id}">${esc(e.name)}</button></h3><p>${timing(e)}${e.seats==='notice'?'':' &nbsp; · &nbsp; '+ages(e)}</p></div><div class="ev-action"><span class="ev-status ${e.seats>0?'available':''}">${state(e)}</span><button class="co-link" data-show="${e.id}">View details ↗</button></div><button class="bookmark" data-save="${e.id}" aria-label="${saved.has(e.id)?'Unsave':'Save'} ${esc(e.name)}" aria-pressed="${saved.has(e.id)}"><svg viewBox="0 0 24 24" width="21" height="21" fill="${saved.has(e.id)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 4Q6 3 7 3H17Q18 3 18 4V21L12 17L6 21Z"/></svg></button></article>`}
function drawMonth(rows){
 const first=date(month+'-01'),end=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
 const change=(d)=>{first.setMonth(first.getMonth()+d);month=iso(first).slice(0,7);render()};
 $('#month').innerHTML=`<div class="co-row cal-top"><button class="co-link" id="prev" aria-label="Previous month">← Prev</button><h2>${fmt(month+'-01',{month:'long',year:'numeric'})}</h2><button class="co-link" id="next" aria-label="Next month">Next →</button></div><div class="month-grid">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>'<b>'+x+'</b>').join('')}${'<span></span>'.repeat(first.getDay())}${Array.from({length:end},(_,i)=>{const ds=month+'-'+String(i+1).padStart(2,'0'),matches=rows.filter(e=>e.day===ds);return matches.length?`<button data-goto="${matches[0].id}" aria-label="${fmt(ds)}, ${matches.length} events" class="k-${matches[0].type}">${i+1}<small>${kinds[matches[0].type]}${matches.length>1?' +'+(matches.length-1):''}</small></button>`:`<span>${i+1}</span>`}).join('')}</div>`;
 $('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1);
}
function render(){
 lengthBox.hidden=activity.value!=='camp';preserve();$('#kept').textContent='('+saved.size+')';
 document.querySelectorAll('[data-quick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.quick===activity.value));
 const all=upcoming.filter(include),rows=calendar?all.filter(e=>e.day.startsWith(month)):all;
 if(calendar)drawMonth(rows);
 $('#matches').textContent=rows.length+' '+(rows.length===1?'date':'dates')+(calendar?' this month':' to explore');
 const later=all.find(e=>e.day.slice(0,7)>month)||all[0];
 $('#results').innerHTML=rows.length?rows.map(card).join(''):`<div class="co-box"><h3>${from?.value&&to?.value&&from.value>to.value?'Choose an end date after the start date.':favorite.checked&&!saved.size?'Save a date using the bookmark.':'No dates match those choices.'}</h3><p>${calendar&&later?'There are matching dates in another month.':'Try a different age, activity or date range.'}</p>${calendar&&later?`<button class="button" data-month="${later.day.slice(0,7)}">Show ${fmt(later.day,{month:'long',year:'numeric'})}</button>`:'<button class="button" data-reset>Show all dates</button>'}</div>`;
}
function reset(){duration.value='';activity.value='';age.value='';favorite.checked=open.checked=false;if(from)from.value=to.value='';month=(upcoming[0]?.day||today).slice(0,7);render()}
function save(id){saved.has(id)?saved.delete(id):saved.add(id);if(!write('saved',[...saved]))$('#kept').textContent='Storage blocked';render()}
function ics(e){
 const dt=e.day.replaceAll('-',''),time=t=>String(Math.floor(t/60)).padStart(2,'0')+String(t%60).padStart(2,'0')+'00';
 const dtString=(k,t)=>e.end?k+';TZID=America/Los_Angeles:'+dt+'T'+time(t):k+';VALUE=DATE:'+dt;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Coastal//Sample//EN','BEGIN:VEVENT','UID:'+e.id+'@coastal-preview','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',dtString('DTSTART',e.start),...(e.end?[dtString('DTEND',e.end)]:[]),'SUMMARY:PREVIEW ONLY - '+e.name.replace(/[\\;,\r\n]/g,' '),'DESCRIPTION:Sample only. No reservation. Confirm with Coastal.','END:VEVENT','END:VCALENDAR',''];download(lines.join('\r\n'),e.id+'-sample.ics','text/calendar')
}
function detail(e){
 const other=upcoming.filter(x=>x.type===e.type&&x.seats>0&&x.id!==e.id&&(!age.value||(+age.value>=x.min&&+age.value<=x.max))).sort((a,b)=>Number(b.end-b.start===e.end-e.start)-Number(a.end-a.start===e.end-e.start)||Math.abs(date(a.day)-date(e.day))-Math.abs(date(b.day)-date(e.day)))[0];
 const d=modal(`<p class="eyebrow">${kinds[e.type]} · Sample listing</p><h2 id="dialog-title">${esc(e.name)}</h2><p><strong>${fmt(e.day,{dateStyle:'full'})}<br>${timing(e)} · ${ages(e)} · ${state(e)}</strong></p><p>${esc(e.body)}</p><p>${esc(e.prep)}</p><div class="demo-line">${e.seats==='notice'?'Information only. No registration.':e.seats==='soon'?'Registration hasn’t opened. Save this date for later.':e.seats===0?'This session is full. Check another date or ask the desk about a waitlist.':e.seats==='desk'?'Please contact the front desk before attending.':'Preview only. The selected date would carry through to registration.'}</div>
 ${other?`<button class="time-row" data-show="${other.id}">${e.seats===0?'Try instead':'Another option'} · ${esc(other.name)} · ${fmt(other.day)} · ${timing(other)} <b>${other.seats} open ↗</b></button>`:''}
 <div class="actions">${e.seats>0?'<button class="button" id="review-event">Preview signup</button>':e.type==='team'?btn('team.html#join','Team evaluation'):btn('visit.html#contact','Front desk')}<button class="button secondary" id="keep">${saved.has(e.id)?'Remove from saved':'Save date'}</button></div><div class="co-row"><button class="co-link" id="ics">Download sample .ics</button>${e.id==='desk'?'':'<button class="co-link" id="share-date">Copy event link</button>'}</div>`);
 $('#keep').onclick=()=>{save(e.id);$('#keep').textContent=saved.has(e.id)?'Remove from saved':'Save date'};
 $('#ics').onclick=()=>ics(e);
 if($('#share-date'))$('#share-date').onclick=ev=>share(ev.target,new URL('events.html?event='+e.id,location.href).href);
 if($('#review-event'))$('#review-event').onclick=()=>{modal(`<p class="eyebrow">Registration preview</p><h2 id="dialog-title">Check your session</h2><p><strong>${esc(e.name)} · ${fmt(e.day)}</strong><br>${timing(e)} · ${ages(e)}<br>Coastal Gymnastics Academy, Vista</p><p>At launch, the gym’s registration provider would confirm the final openings, requirements and price. This example stops here. No spot has been reserved.</p><button class="button" data-show="${e.id}">Back to details</button>`)};
}
document.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;const a=t.dataset;
 if(a.quick){activity.value=activity.value===a.quick?'':a.quick;render()}
 if(a.show){const e=events.find(x=>x.id===a.show);if(e)detail(e)}
 if(a.save){save(a.save);document.querySelector('[data-save="'+a.save+'"]')?.focus({preventScroll:true})}
 if(a.goto){const card=$('#date-'+a.goto);card.scrollIntoView({block:'center'});$('button',card).focus({preventScroll:true})}
 if(a.month){month=a.month;render()}if('reset'in a)reset()
});
$('.event-controls').onchange=render;$('#clear').onclick=reset;
const initial=upcoming.find(e=>e.id===q.get('event'));render();if(initial)detail(initial);
})();
