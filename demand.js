/* Local prototype. Import and export only predefined codes and aggregate counts. */
(()=>{
'use strict';
const {$,esc,read,pName,modal,download,select}=CoastalDemo;
const report=ReportDemo, {word,times,source}=report;
const allowed=new Set(source.map(r=>r.p)), dayCodes=new Set(report.days.map(r=>r[0]));
const header='program,day,period,enrolled,capacity,waitlist,starts,drops';
let enrolled=0;
const filters=['program','day','action','period-filter'];
$('#seats .co-row').insertAdjacentHTML('beforeend',select('period-filter','Time of day',[['','All times'],...Object.entries(times)]));
$('#metrics').insertAdjacentHTML('afterend',`<section class="co-box insight" id="insight" aria-live="polite"></section>
<details id="sheets" class="new-family"><summary>Try the report template or export this view</summary>
<p>Use fictional counts only. The template takes one row per program, day and time band. No names, contact or payment fields. Sample edits last until you reload.</p>
<div><button class="co-link" id="template-file">Get sample CSV</button><button id="blank-file" class="co-link">Blank CSV template</button><button class="co-link" id="export">Export filtered counts</button></div>
<p>Use the sample’s program codes, mon–sat and morning, early or late. Enter whole numbers for enrollment, capacity, waitlist entries, planned starts and drops.</p>
<label class="co-field">Test a local summary file<input type="file" id="upload" accept=".csv,text/csv"></label><p id="feedback" role="status"></p></details>`);
$('#seats').insertAdjacentHTML('afterend',`<section id="desk-bookings" class="wrap co-space co-box"><p class="eyebrow">Practice front desk</p><h2>What families booked</h2><p>Only examples made in this browser appear here. These bookings stay separate from weekly enrollment.</p><div id="agenda"></div><div class="actions"><a class="text-link" href="events.html#find">Event finder</a><a class="text-link" href="parties.html">Parties</a><a class="text-link" href="lessons.html">Lessons</a></div></section>`);
function ledger(){$('#agenda').innerHTML=Practice.list()}
ledger();document.addEventListener('sample-bookings',ledger);
const initialRows=()=>source.map(r=>({...r}));
const csv=rows=>[header,...rows.map(r=>[r.p,r.d,r.t,r.n,r.m,r.w,r.add,r.drop].join(','))].join('\r\n')+'\r\n';
const put=(id,name,rows)=>$('#'+id).onclick=()=>download(csv(rows()),name+'.csv','text/csv');
put('template-file','coastal-example',initialRows);put('blank-file','coastal-template',()=>[]);put('export','coastal-sample-review',()=>report.filtered);
function parse(text){
 const lines=text.trim().split(/\r?\n/);if(lines.shift()!==header||!lines.length||lines.length>500)throw Error('Use the exact eight template columns and 1–500 summary rows.');
 const ids=new Set();
 return lines.map((line,i)=>{
 const [p,d,t,...v]=line.split(',').map(s=>s.trim()),id=p+d+t;
 if(!allowed.has(p)||!dayCodes.has(d)||!Object.hasOwn(times,t)||v.length!==5||v.some(x=>!/^\d{1,3}$/.test(x))||ids.has(id))throw Error('Row '+(i+2)+' has an invalid code, duplicate time band or invalid count. Previous report unchanged.');
 const [n,m,w,add,drop]=v.map(Number);if(!m||drop>n)throw Error('Check capacity and drops on row '+(i+2)+'.');
 ids.add(id);return {p,d,t,n,m,w,add,drop,open:Math.max(0,m-n),future:Math.max(0,m-n-add+drop)};
 })
}
function reload(v){filters.forEach(k=>$('#'+k).value='');enrolled=0;report.replace(v);summary()}
$('#upload').onchange=async e=>{const file=e.target.files[0];if(!file)return;
 try{if(file.size>50000||!file.name.toLowerCase().endsWith('.csv'))throw Error('Choose a small CSV in the sample format.');
 const v=parse(await file.text());reload(v);$('#feedback').textContent='Loaded '+v.length+' summary rows locally.'}
 catch(err){$('#feedback').textContent=err.message}e.target.value=''};
function prefs(r){return read('prefs').filter(v=>typeof v==='string'&&v.startsWith([r.p,r.d,r.t,''].join('|')))}
function summary(){
 const rows=report.filtered,priority=rows.filter(r=>r.w&&r.open).sort((a,b)=>Math.min(b.w,b.future,b.open)-Math.min(a.w,a.future,a.open));
 const first=priority[0]||rows.find(r=>r.w)||rows[0], potential=priority.reduce((n,r)=>n+Math.min(r.w,r.open,r.future),0);
 const details=first?pName(first.p)+' · '+word(first.d)+' · '+times[first.t]:'';
 const copy=!first?'Clear your filters to compare other sections.':priority.length?'Check up to '+Math.min(first.w,first.open,first.future)+' openings in this section first. Confirm age, placement, timing and pending starts in Jackrabbit.':first.w?'Check another day in this program before adding coaches or floor time.':'Check demand for these openings before adding a section.';
 $('#insight').innerHTML=`<p class="eyebrow">Suggested first review</p><h2>${details||'No matching sections'}</h2><p>${copy}</p>
 ${first?'<p><strong>'+first.open+' open now · '+first.w+' waitlist entries · '+prefs(first).length+' local preferences</strong></p>':''}
 <p class="co-note">Across these filters, ${potential} openings merit a waitlist review. Entries can overlap. Practice enrollments across all filters this session: ${enrolled}.</p>
 <div class="actions">${first?'<button class="button" data-review="'+report.get().indexOf(first)+'">Review this section</button>':''}<button class="co-link" id="clear-report">Clear filters</button><button class="co-link" id="reset-report">Restore sample data</button></div>`;
 $('#clear-report').onclick=()=>{filters.forEach(k=>$('#'+k).value='');report.replace(report.get());summary()};
 $('#reset-report').onclick=()=>{reload(initialRows());$('#feedback').textContent='Original examples restored.'};
}
function inspect(i){
 const r=report.get()[i],alt=report.get().filter(x=>x.p===r.p&&x!==r&&x.open>0&&x.future>0).sort((a,b)=>b.future-a.future);
 const eligible=r.open>0&&r.future>0&&r.w>0;
 const d=modal(`<p class="eyebrow">Section review · Practice</p><h2 id="dialog-title">${pName(r.p)}</h2>
 <p><b>${word(r.d)} · ${times[r.t]}</b><br>${r.n} of ${r.m} enrolled · ${r.w} waitlist entries</p>
 <p>${r.open} open now. With ${r.add} scheduled starts and ${r.drop} planned drops, expect ${r.future} openings. ${prefs(r).length} local schedule preferences match this time band.</p>
 ${eligible?`<div class="demo-line">Example only. Verify the section in Jackrabbit before making an offer.</div>
 <label class="checkline"><input type="checkbox" id="eligible">An eligible family confirmed this time and the seat is free.</label>
 <button class="button" id="fill" disabled>Simulate one enrollment</button>`:'<p>'+(!r.w?'There is no waitlist here. Check nearby requests.':'No uncommitted seat to offer now. Check other times or model a new section.')+'</p>'}
 ${alt.length?'<h3>Other times to check</h3>'+alt.map(x=>'<button class="co-link" data-review="'+report.get().indexOf(x)+'">'+word(x.d)+' · '+times[x.t]+' · '+x.future+' projected, '+x.w+' waiting</button><br>').join(''):''}
 <div class="actions"><a class="text-link" href="#trial" id="model">Test a new section</a></div>`);
 $('#model',d).onclick=()=>d.close();
 if(eligible){
 $('#eligible',d).onchange=e=>$('#fill',d).disabled=!e.target.checked;
 $('#fill',d).onclick=()=>{
 if(!$('#eligible',d).checked||r.open<1||r.w<1||r.future<1)return;
 const v=report.get().slice();v[i]={...r,n:r.n+1,w:r.w-1,future:r.future-1,open:r.open-1};enrolled++;report.replace(v);summary();
 modal('<p class="eyebrow">Example recorded</p><h2 id="dialog-title">'+pName(r.p)+' now has '+(r.n+1)+' of '+r.m+' seats filled</h2><p>'+word(r.d)+' · '+times[r.t]+'<br>'+r.open+' open before, '+(r.open-1)+' now. Waitlist entries fell from '+r.w+' to '+(r.w-1)+'.</p><p>Only this local report changed. Nothing was sent to a family or to Jackrabbit.</p><button class="button" id="back-report">Return to report</button>');$('#back-report').onclick=()=>d.close();
 };
 }
}
$('#seats').addEventListener('change',summary);
document.addEventListener('preferences-changed',summary);
document.addEventListener('click',e=>{const b=e.target.closest('[data-review]');if(b)inspect(+b.dataset.review)});
summary();
})();
