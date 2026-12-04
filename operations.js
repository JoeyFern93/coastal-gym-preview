/* Demonstration data only. No administrative connections or live business metrics. */
(()=>{
'use strict';
const {$,root,esc,read,write,select,days,programs,pName,btn,iso,today,fmt,kinds}=CoastalDemo;
const sample=[
 ['radical-rollers','tue','late',12,12,6,0,0],['radical-rollers','thu','early',6,12,3,1,0],['radical-rollers','sat','morning',11,12,1,0,1],
 ['big-kahunas','thu','late',8,8,5,0,0],['big-kahunas','tue','morning',5,8,3,0,0],['big-kahunas','wed','early',4,8,0,0,0],
 ['level-1','tue','late',7,8,4,1,1],['level-1','sat','morning',8,8,4,0,0],['level-1','fri','early',4,8,0,0,0],
 ['coastal-cruisers','sat','morning',4,6,0,0,1],['coastal-cruisers','wed','morning',3,6,0,0,0],['tumbling','thu','late',8,8,5,0,1]
].map(([p,d,t,n,m,w,add,drop])=>({p,d,t,n,m,w,add,drop,open:Math.max(0,m-n),future:Math.max(0,m-n-add+drop)}));
const word=d=>days.find(x=>x[0]===d)?.[1]||'',times={morning:'Before noon',early:'Noon–4 PM',late:'4 PM onward'};
const req=read('prefs').map(x=>x.split('|')).filter(([p,d,t,s])=>programs.some(x=>x[0]===p)&&word(d)&&Object.hasOwn(times,t)&&['now','later'].includes(s));
const dayAfter=new Date();dayAfter.setDate(dayAfter.getDate()+5);
root.innerHTML=`<section class="wrap title-alone"><p class="eyebrow">Staff demo · Fictional data</p><h1>Where do families <span>need a class?</span></h1><p class="lede">Check for seats you can use now, then look for time slots that may need another section.</p><div class="demo-line">Public prototype. All class figures are invented. Preferences and announcements are local to this browser. Nothing connects to a staff account.</div><div class="co-row topics"><a href="#seats">Capacity</a><a href="#requests">Schedule requests</a><a href="#trial">Try a new section</a><a href="#notices">Add an announcement</a></div></section>
 <section class="wrap co-space" id="seats"><div class="co-row">${select('program','Program',[['','All sample programs'],...programs.filter(([p])=>sample.some(x=>x.p===p))])}${select('day','Day',[['','All days'],...days.filter(([d])=>sample.some(x=>x.d===d))])}${select('action','Review',[['','All sections'],['check','Openings with a waitlist'],['tight','Full with a waitlist'],['space','Open with no waitlist']])}</div><div id="metrics" class="stats" aria-live="polite"></div><div class="co-box" id="section-list"></div><p class="co-note">Waitlist entries may repeat across sections. Projected seats reflect scheduled starts and drops. Check holds, eligibility and timing in Jackrabbit before offering an opening.</p></section>
 <section class="wrap co-two co-space"><div id="requests" class="co-box soft"><p class="eyebrow">This browser only</p><h2>Requested times</h2><p>Explicit schedule preferences from the demo. Identical choices count once here. These are separate from actual waitlists and enrollment.</p><div id="request-list"></div><div class="actions"><button class="button" id="try-request">Try a preference</button><button class="co-link" id="clear-req">Reset demo requests</button></div></div>
 <div id="trial" class="co-box"><p class="eyebrow">Planning scenario</p><h2>Try another section.</h2><p>Use an estimate of confirmed interest after checking nearby alternatives. Count each potential enrollment once.</p>
 <div class="stack">${[['capacity','New seats',8,24],['interest','Ready to start',5,30],['target','Minimum starters',6,24]].map(([k,title,v,max])=>`<label class="slider">${title} <output id="${k}-n"></output><input id="${k}" type="range" min="${k==='interest'?0:1}" max="${max}" value="${v}"></label>`).join('')}</div><div id="scenario" class="demo-line" aria-live="polite"></div></div></section>
 <section class="wrap co-space co-box" id="notices"><p class="eyebrow">Front desk · Example workflow</p><h2>One update for the site and calendar.</h2><p>Try a structured announcement with sample copy. Review it before adding it to this device. It disappears from upcoming dates after the event.</p><div class="co-two"><form id="notice-form" class="stack">${select('template','Announcement',[['closure','Holiday closure'],['camp','School-break camp'],['clinic','Skill clinic'],['open','Open Gym']])}<label class="co-field">Date<input type="date" id="notice-day" required min="${today}" value="${iso(dayAfter)}"></label>${select('period','Time',[['am','9 AM – noon'],['pm','1 PM – 4 PM']])}<button class="button">Preview announcement</button></form><div class="co-box soft" id="proof" aria-live="polite"></div></div><div class="co-row"><a class="text-link" href="index.html#upcoming">View home ↗</a><a class="text-link" href="calendar.html" id="cal">View calendar ↗</a><button class="co-link" id="remove-post">Clear local announcement</button></div></section>`;
function show(){
 const rows=sample.filter(r=>(!$('#program').value||r.p===$('#program').value)&&(!$('#day').value||r.d===$('#day').value)&&(!$('#action').value||$('#action').value===(r.open?r.w?'check':'space':'tight')));
 const sum=k=>rows.reduce((a,r)=>a+r[k],0),match=rows.filter(r=>r.open&&r.w);
 $('#metrics').innerHTML=[[sum('n')+' / '+sum('m'),'Seats filled'],[sum('w'),'Waitlist entries'],[match.length,'Sections with both'],[sum('future'),'Projected openings']].map(([n,t])=>`<div><strong>${n}</strong><span>${t}</span></div>`).join('');
 $('#section-list').innerHTML=`<p class="eyebrow">Sample weekly review</p><h2>${rows.length?'What to check first':'No matching sections'}</h2>`+rows.sort((a,b)=>Number(!!(b.w&&b.open))-Number(!!(a.w&&a.open))||b.w-a.w).map(r=>{
 const alt=sample.find(x=>x.p===r.p&&x.d!==r.d&&x.future>x.w);
 const tip=r.w&&r.open?'Review waitlist first':r.w&&r.future?'Check upcoming drops':r.w&&alt?'Offer '+word(alt.d)+' if eligible':r.w?'Validate another section':'Show these openings';
 return `<div class="ops-row"><div><b>${pName(r.p)}</b><small>${word(r.d)} · ${times[r.t]}</small></div><div><meter min="0" max="${r.m}" value="${r.n}"></meter><small>${r.n}/${r.m} filled · ${r.w} waiting</small></div><div><b>${tip}</b><small>${r.open} open now · ${r.future} projected</small></div></div>`
 }).join('');
}
$('#seats').onchange=show;show();
$('#request-list').innerHTML=req.length?req.map(([p,d,t,s])=>`<p class="req"><strong>${pName(p)} · ${word(d)}</strong><br>${times[t]} · ${s==='later'?'Later this season':'Ready now'}</p>`).join(''):'<p>No local requests yet. Try the button below or choose “Suggest a time” on Schedule.</p>';
$('#try-request').onclick=()=>CoastalDemo.demand('radical-rollers','tue');
$('#clear-req').onclick=()=>{write('prefs',[]);$('#request-list').textContent='Demo requests cleared.'};
function estimate(){const [m,n,t]=['capacity','interest','target'].map(id=>{const v=+$('#'+id).value;$('#'+id+'-n').textContent=v;return v});$('#scenario').textContent=t>m?'Your minimum is higher than capacity. Adjust the plan.':`${Math.min(n,m)} of ${m} seats · ${Math.round(Math.min(n,m)/m*100)}% full. ${n<t?'Confirm '+(t-n)+' more before testing a class.':'Check coaching and floor space for a pilot.'}${n>m?' '+(n-m)+' would still need another time.':''}`}
$('#trial').oninput=estimate;estimate();
const templates={closure:['Holiday closure','Regular classes will pause for the day. Please check the team schedule separately.',0],camp:['School-break camp','Gymnastics stations and group activities. Bring water and a snack. Ask the desk for availability.',5],clinic:['Cartwheel workshop','Practice hand placement and landing with a coach. Ask about prerequisites.',5],open:['Extra open gym','Check in with the front desk and confirm supervision requirements before attending.',6]};
function proof(item,active=false){const p=$('#proof');if(!item){p.textContent='Choose an update to see the headline, date, age range and details a family would read alongside a flyer.';return}
 p.innerHTML=`<p class="eyebrow">${active?'On this device':'Draft for review'}</p><div class="mini-poster"><img src="assets/program-3.webp" alt=""><div><small>COASTAL GYMNASTICS</small><h3>${esc(item.name)}</h3></div></div><strong>${fmt(item.day)} · ${CoastalDemo.timing(item)} · ${CoastalDemo.ages(item)}</strong><p>${esc(item.body)}</p>${active?'Saved locally. Refresh an open preview to see this change.':'<button class="button" id="post">Approve for local preview</button>'}`;
 if(!active)$('#post').onclick=()=>{if(write('post',item))proof(item,true);else p.textContent='Local storage unavailable.'};else $('#cal').href='calendar.html?month='+item.day.slice(0,7)
}
proof(read('post',null),true);
$('#notice-form').oninput=()=>proof(null);
$('#template').onchange=()=>{$('#period').disabled=$('#template').value==='closure'};$('#template').onchange();
$('#notice-form').onsubmit=e=>{e.preventDefault();const type=$('#template').value,[name,body,min]=templates[type],start=type==='closure'?0:$('#period').value==='am'?540:780;proof({name,body,min,max:99,day:$('#notice-day').value,type,start,end:start?start+180:0});$('#proof').scrollIntoView({block:'center'})};
$('#remove-post').onclick=()=>{write('post',null);proof(null);$('#cal').href='calendar.html'};
})();
