/* Isolated sample ledger. No names, accounts, payments, APIs or real bookings. */
(()=>{
'use strict';
const {$,esc,read,write,fmt,at,modal,download,iso,date,today}=CoastalDemo;
const key='family-bookings-v1';
const rows=()=>{const v=read(key);return Array.isArray(v)?v.filter(r=>r&&['party','lesson','event'].includes(r.kind)&&/^DEMO-[A-Z0-9]+$/.test(r.id)&&/^20\d\d-\d\d-\d\d$/.test(r.day)&&Number.isInteger(r.start)&&Number.isInteger(r.end)&&Number.isInteger(r.count)):[]};
const plus=(ds,n)=>{const d=date(ds);d.setDate(d.getDate()+n);return iso(d)};
const closed=ds=>[['2026-12-11','2026-12-13'],['2026-12-24','2026-12-26'],['2026-12-31','2027-01-03']].some(([a,b])=>a<=ds&&ds<=b)||CoastalDemo.events.some(e=>e.type==='closure'&&e.day===ds);
const when=r=>fmt(r.day,{weekday:'long',month:'short',day:'numeric',year:'numeric'})+' · '+at(r.start)+' – '+at(r.end);
const conflict=(r,except)=>rows().some(x=>x.id!==except&&x.kind===r.kind&&x.day===r.day&&x.start<r.end&&x.end>r.start);
const count=id=>rows().filter(r=>r.kind==='event'&&r.event===id).reduce((sum,r)=>sum+r.count,0);
const storageError='Your browser couldn’t save the example. Allow storage for this preview to continue.';
function save(v){if(!write(key,v))return false;document.dispatchEvent(new Event('sample-bookings'));return true}
function pop(html){let d=modal(html);$('#dialog-title',d).tabIndex=-1;$('#dialog-title',d).focus({preventScroll:true});return d}
function card(r){return '<article class="booking-card"><div><b>'+esc(r.label)+'</b><small>'+when(r)+' PT</small><small>'+esc(r.note)+' · '+esc(r.id)+'</small></div><button class="co-link" data-receipt="'+r.id+'">View booking</button></article>'}
function list(kind=''){
 const v=rows().filter(r=>!kind||r.kind===kind).sort((a,b)=>a.day.localeCompare(b.day)||a.start-b.start);
 return v.map(card).join('')||'<p class="co-note">No sample bookings yet on this device.</p>'
}
const titles={event:'event',party:'party',lesson:'lesson'};
const urls={event:'events',party:'parties',lesson:'lessons'};
function receipt(id){
 const r=rows().find(x=>x.id===id);
 if(!r)return pop('<h2 id="dialog-title">This example has been removed.</h2>');
 const isParty=r.kind==='party';
 let d=pop(`<p class="eyebrow">Practice confirmation · ${r.id}</p><h2 id="dialog-title">${esc(r.label)}</h2><p><b>${when(r)} Pacific</b><br>${esc(r.note)}</p>
 <div class="demo-line">Example only. No real reservation, charge or email. Saved in this browser.</div>
 <h3>${isParty?'Your party checklist':'Before you come in'}</h3>
 <p>${esc(r.prep)}</p>${isParty?'<p><b>By '+fmt(plus(r.day,-7))+'</b> · Confirm your headcount and pay the $'+(r.cost-50)+' balance. Have each guest’s guardian complete Coastal’s waiver. Bring your cake, plates and utensils.</p>':''}
 <p>1281 Liberty Way, Suite B, Vista, CA</p>
 <div class="actions"><button class="button" id="add-date">Add example to calendar</button><button class="button secondary" id="manage">Manage booking</button></div>
 <p><a class="text-link" id="ops-link" href="operations.html#desk-bookings">See what staff receive</a></p>`);
 $('#add-date',d).onclick=()=>{const ts=m=>r.day.replaceAll('-','')+'T'+String(Math.floor(m/60)).padStart(2,'0')+String(m%60).padStart(2,'0')+'00';
 download(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Coastal//Sample only//EN','BEGIN:VEVENT','UID:'+id+'@coastal-preview','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=America/Los_Angeles:'+ts(r.start),'DTEND;TZID=America/Los_Angeles:'+ts(r.end),'SUMMARY:DEMO ONLY - '+String(r.label).replace(/[\\,;\r\n]/g,' '),'DESCRIPTION:This is a practice booking only.','END:VEVENT','END:VCALENDAR',''].join('\r\n'),id+'.ics','text/calendar')};
 $('#ops-link',d).onclick=()=>d.close();
 $('#manage',d).onclick=()=>{
 let a=pop(`<p class="eyebrow">Manage example · ${id}</p><h2 id="dialog-title">Change your plans?</h2><p>${esc(r.label)}<br>${when(r)}</p><p>Keep the current booking until you confirm a replacement. Canceling returns the space to this demo.</p><div class="actions"><a class="button" href="${urls[r.kind]}.html?change=${id}#choose">Choose another time</a><button class="button secondary" id="cancel-booking">Cancel sample booking</button><button class="co-link" id="keep-booking">Keep this time</button></div>`);
 $('#keep-booking',a).onclick=()=>receipt(id);
 $('#cancel-booking',a).onclick=()=>{const ok=save(rows().filter(x=>x.id!==id));pop('<h2 id="dialog-title">'+(ok?'Sample booking canceled':storageError)+'</h2><p>'+(ok?'The space is available again in the preview.':'Your booking has not changed.')+'</p><button class="button" id="done">Done</button>');$('#done').onclick=()=>a.close()};
 };
}
const changing=kind=>rows().find(r=>r.kind===kind&&r.id===new URLSearchParams(location.search).get('change'));
function review(r,description,check){
 const prev=changing(r.kind);
 const d=pop(`<p class="eyebrow">Practice checkout · ${titles[r.kind]}</p><h2 id="dialog-title">${prev?'Review your change':'Review your booking'}</h2>${prev?'<p>Replacing '+when(prev)+'</p>':''}<p><strong>${esc(r.label)}</strong><br>${when(r)} Pacific<br>${esc(r.note)}</p>${description}<div class="demo-line">Sample family · No payment or contact details needed. This stays on your device.</div><div role="alert" id="booking-error"></div><div class="actions"><button class="button" id="confirm-booking">${prev?'Confirm time change':r.kind==='party'?'Simulate $50 deposit & reserve':'Confirm sample booking'}</button><button class="co-link" id="edit-booking">Change selection</button></div>`);
 $('#edit-booking',d).onclick=()=>d.close();
 $('#confirm-booking',d).onclick=()=>{
 const err=$('#booking-error',d);
 if((prev&&!changing(r.kind))||!check(prev)){err.textContent='This selection is no longer available. Choose another time.';return}
 const id=prev?.id||'DEMO-'+Date.now().toString(36).toUpperCase();
 if(!save([...rows().filter(x=>x.id!==id),{...r,id}])){err.textContent=storageError;return}
 if(prev)history.replaceState(null,'',location.pathname);
 receipt(id);
 };
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-receipt]');if(b)receipt(b.dataset.receipt)});
window.addEventListener('storage',()=>document.dispatchEvent(new Event('sample-bookings')));
window.addEventListener('pageshow',e=>{if(e.persisted)document.dispatchEvent(new Event('sample-bookings'))});
window.Practice={rows,list,plus,closed,when,review,changing,conflict,count,receipt};
})();
