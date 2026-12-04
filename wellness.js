/* Only Jackrabbit's public timetable is requested. Zenamu confirms reservations and availability. */
(()=>{
  'use strict';
  const {$,esc,q,root,listings,programs,select,days,out}=window.CoastalDemo;
  const {studio,match,label,time,future,visits}=window.CoastalPilates;
  const api=window.CoastalClasses;
  const appointments='https://app.zenamu.com/coastal-adult-wellness-center/appointments';
  const mainCalendar='https://app.zenamu.com/coastal-adult-wellness-center?tab=schedule';
  const visitsPage=q.get('service')==='consultations'||location.hash==='#consultations';
  const switcher=`<nav class="wrap wellness-types" aria-label="Adult Wellness services">
    <a href="wellness.html" ${!visitsPage?'aria-current="page"':''}>Mat Pilates</a>
    <a href="wellness.html?service=consultations" ${visitsPage?'aria-current="page"':''}>Consultations</a>
  </nav>`;
  const groupByDate=rows=>rows.reduce((groups,s)=>{(groups[s.date]||=[]).push(s);return groups},{});
  if(visitsPage){
    document.title='Wellness appointments | Coastal Gymnastics Academy · Preview';
    root.innerHTML=switcher+`<section class="wrap visit-intro">
      <p class="eyebrow">Adult Wellness · Vista</p>
      <h1>Consultation <span>and Treatment</span></h1>
      <p>NIKS Medical Spa · 60 minutes · 1281 Liberty Way, Suite B</p>
      <div class="well-actions"></div>
      <a class="well-appointment" href="${appointments}" target="_blank" rel="noopener noreferrer">Browse other appointment options ↗</a>
    </section>
    <section class="wrap book-wrap" id="sessions">
      <div class="well-head"><h2>Choose a time</h2><a href="${mainCalendar}" target="_blank" rel="noopener noreferrer">Live Zenamu calendar ↗</a></div>
      <p class="well-muted">All times Pacific. Select a time to review the service and confirm availability with the provider in Zenamu.</p>
      <div class="visit-days" id="sessions-list" aria-live="polite"></div>
      <p class="well-muted well-source">Times checked December 4, 2026. Check Zenamu for changes and additional dates.</p>
    </section>`;
    function showVisits(){
      const rows=visits(),first=rows[0];
      $('.well-actions').innerHTML=first?out(first.url,'Book '+label(first)+' · '+time(first))+'<a class="text-link" href="#sessions">All times ↓</a>':out(mainCalendar,'Open the live schedule');
      $('#sessions-list').innerHTML=first?sessionList(rows,true):'<p>Check the live calendar for new appointments.</p>';
    }
    showVisits();
    addEventListener('pageshow',showVisits);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)showVisits()});
    return;
  }
  const slot=q.get('slot'),oldSlot=!slot&&q.has('start')&&q.has('end')&&q.has('day');
  let options=[],selected=null,filter='',loading=true;
  const listingDays=[['','All dates'],['tue','Tuesdays'],['thu','Thursdays']];
  root.innerHTML=switcher+`
  <section class="wrap well-top">
    <div><p class="eyebrow">Adult Wellness · Vista</p><h1>Golden Hour <span>Mat Pilates</span></h1>
      <p>45 minutes · All levels · Upstairs at Coastal</p>
      <div class="well-actions"></div>
      <a class="well-appointment" href="wellness.html?service=consultations">See Wednesday appointment times ↗</a>
    </div>
    <img src="studio.webp" alt="Mats set out in the upstairs Pilates studio at Coastal" width="1206" height="2117" fetchpriority="high">
  </section>
  <section class="wrap book-wrap" id="sessions">
    <div class="well-head"><h2>Choose a Pilates class</h2><a href="${studio}" target="_blank" rel="noopener noreferrer">Live Zenamu calendar ↗</a></div>
    <p class="well-muted">All times Pacific. Select a session to confirm availability and finish booking in Zenamu.</p>
    <div class="well-body">
      <aside>
       <details class="well-align" id="overlap" ${slot||oldSlot?'open':''}>
        <summary><span><strong>Coming with a gymnast?</strong><small>Match Pilates with a gymnastics class</small></span></summary>
        <div class="well-select">
          <div id="gym-pick" aria-live="polite">Checking the weekly Jackrabbit schedule…</div>
          <div id="match-detail" role="status"></div>
          <button class="co-link" id="remove-match" type="button" hidden>Clear gymnastics class</button>
          <p class="well-muted">Class times come from Jackrabbit. Check your family’s schedule and any closures before booking. An adult must stay on the floor for Parent &amp; Me.</p>
        </div>
       </details>
       <div class="well-side"><h3>Before you come</h3><p>Golden Hour Pilates leads a low-impact mat class in the upstairs studio at 1281 Liberty Way, Suite B, Vista.</p><p>Pilates and gymnastics have separate registrations. Your gymnastics spot stays unchanged when you book Pilates.</p><a class="text-link" href="classschedules.html">Gymnastics schedule ↗</a></div>
      </aside>
      <div class="well-list">
        <div class="well-filters" role="group" aria-label="Filter Pilates by weekday">${listingDays.map(([id,name])=>`<button type="button" data-when="${id}" aria-pressed="${!id}">${name}</button>`).join('')}</div>
        <div id="sessions-list" aria-live="polite"></div>
        <p class="well-muted well-source">Session links checked Dec 4, 2026, through Jan 7, 2027. Zenamu has the latest changes and additional dates.</p>
        <a href="${studio}" target="_blank" rel="noopener noreferrer" class="text-link">See the full live schedule ↗</a>
      </div>
    </div>
  </section>
  <section class="wrap well-end"><div><p class="eyebrow">One-on-one visits</p><h2>Wellness appointments</h2><p>See appointment times with NIKS Medical Spa.</p></div><a class="button" href="wellness.html?service=consultations">Choose an appointment ↗</a></section>`;
  const attend=r=>r.name+' · '+r.dayLabel+' · '+r.time;
  const inProgram=(r,p)=>!p||api.keyFor(r)===p;
  const fits=(r,s)=>{const fit=match(r,s);return fit&&(!$('#gym-buffer')?.checked||fit.comfortable)};
  const matches=r=>future().filter(s=>fits(r,s));
  const range=n=>n===0?'no gap':n+' min';
  function sessionList(rows,visit=false){
    return Object.values(groupByDate(rows)).map(list=>`<article class="well-day">
      <h3>${label(list[0],true)}</h3>
      ${list.map(s=>{
        const fit=!visit&&selected&&match(selected,s);
        const hint=fit?`<small class="${fit.comfortable?'well-ok':'well-tight'}">${fit.comfortable?'Fits practice':'Tight timing'} · ${range(fit.before)} after drop-off · ${range(fit.after)} before pickup</small>`:'';
        return `<div class="well-session"><div><strong>${time(s)}</strong>${hint}</div><a class="button" href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="Book ${visit?'Consultation and Treatment':'Pilates'}, ${label(s,true)}, ${time(s)} in Zenamu">Book ↗</a></div>`;
      }).join('')}</article>`).join('');
  }
  function render(){
    const pending=loading&&(slot||oldSlot);
    const keep=pending?[]:selected?matches(selected):future().filter(s=>!filter||s.day===filter);
    const first=keep[0];
    const primary=$('.well-actions');
    const book=first?`<a class="button well-book" href="${first.url}" target="_blank" rel="noopener noreferrer">Book ${label(first)} · ${time(first)} ↗</a>`:out(studio,'Open the Pilates calendar');
    if(pending){primary.textContent='Checking your gymnastics time…';$('#sessions-list').textContent='Looking for matching Pilates dates…';$('.well-filters').hidden=true;return}
    primary.innerHTML=book+`<a href="#sessions" class="text-link" id="dates-jump">${selected?'Matching dates':'All dates'} ↓</a>`;
    $('#dates-jump').onclick=()=>{if(!selected&&filter){filter='';render()}};
    $('#remove-match').hidden=!selected;
    $('.well-filters').hidden=!!selected;
    document.querySelectorAll('[data-when]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.when===filter)));
    const answer=$('#match-detail');
    if(selected){
      const parent=api.keyFor(selected)==='coastal-cruisers';
      const text=parent?'An adult participates in this class. Choose a separate visit or arrange another participating adult.':keep.length?keep.length+(keep.length===1?' Pilates session fits':' Pilates sessions fit')+' within this weekly time. Confirm supervision and check the travel time between floors.':'No listed 45-minute class fits completely inside this gymnastics time. Try another class or plan a separate visit.';
      answer.innerHTML=`<div class="well-selection"><strong>${esc(attend(selected))}</strong><p>${text}</p></div>`;
    }else if(!loading)answer.innerHTML='';
    $('#sessions-list').innerHTML=keep.length?sessionList(keep):`<div class="well-empty"><h3>${selected?'No matching Pilates dates':'No more dates in this list'}</h3><p>${selected?'Check another gymnastics time, or view all Pilates dates to plan a separate visit.':'See the studio’s live calendar for new sessions.'}</p>${selected?'<button class="button" type="button" id="all-pilates">Show all Pilates sessions</button>':out(studio,'Open Zenamu')}</div>`;
    if($('#all-pilates'))$('#all-pilates').onclick=clear;
  }
  function sync(){
    const url=new URL(location.href);
    for(const k of ['slot','day','start','end'])url.searchParams.delete(k);
    if(selected){url.searchParams.set('slot',selected.id);url.searchParams.set('day',selected.days[0])}
    history.replaceState(history.state,'',url)
  }
  function clear(){selected=null;filter='';if($('#gym-program')){$('#gym-program').value='';$('#gym-day').value='';$('#gym-buffer').checked=false;fillTimes()}sync();render()}
  $('#remove-match').onclick=clear;
  document.querySelectorAll('[data-when]').forEach(b=>b.onclick=()=>{filter=b.dataset.when;render()});
  function fillTimes(){
    const p=$('#gym-program').value,d=$('#gym-day').value;
    const dates=future(),buffer=$('#gym-buffer').checked;
    const choices=[];
    for(const r of options.filter(r=>inProgram(r,p)&&(!d||r.days.includes(d)))){
      const fit=dates.filter(s=>!d||s.day===d).map(s=>match(r,s)).filter(Boolean);
      const comfortable=fit.some(f=>f.comfortable);
      if(buffer&&!comfortable)continue;
      const note=comfortable?' · Pilates fits':fit.length?' · Tight timing':'';
      choices.push([r.id,(!d?r.dayLabel+' · ':'')+r.time+(!p||p==='levels-2-3'?' · '+r.name:'')+note]);
    }
    const prompt=choices.length?'Choose a class ('+choices.length+')':buffer?'No times with a 5 min gap':'No classes on this day';
    $('#gym-times').innerHTML=select('gym-time','Gymnastics class',[['',prompt],...choices],selected?.id);
    $('#gym-time').disabled=!choices.length;
    if(!choices.length)$('#gym-times').insertAdjacentHTML('beforeend','<p class="well-muted">'+(buffer?'No full Pilates class fits with both gaps. Clear the checkbox or change the program or day.':'Try a different program or day.')+'</p>');
    $('#gym-time').onchange=()=>{selected=options.find(r=>r.id===$('#gym-time').value)||null;filter='';sync();render()};
  }
  async function getGym(){
    try{
      options=api.filterRows((await listings()).filter(r=>r.days.length&&r.start!==null&&r.end!==null));
      if(!options.length)throw Error();
      selected=options.find(r=>slot?r.id===slot:oldSlot&&r.days.includes(q.get('day'))&&r.start===Number(q.get('start'))&&r.end===Number(q.get('end')))||null;
      const opts=programs.filter(([id])=>options.some(r=>inProgram(r,id)));
      $('#gym-pick').innerHTML=select('gym-program','Program',[['','All programs'],...opts],selected?api.keyFor(selected):'')+select('gym-day','Day',[['','Any day'],...days.filter(([id])=>options.some(r=>r.days.includes(id)))],selected?.days[0]||'')+'<div id="gym-times"></div>';
      $('#gym-times').insertAdjacentHTML('beforebegin','<label class="gym-buffer"><input type="checkbox" id="gym-buffer">Allow at least 5 minutes before and after Pilates</label>');
      for(const id of ['#gym-program','#gym-day','#gym-buffer'])$(id).onchange=()=>{if(id!=='#gym-buffer'||!selected||!matches(selected).length)selected=null;filter='';fillTimes();sync();render()};
      fillTimes();loading=false;render();
      if((slot||oldSlot)&&!selected)$('#match-detail').textContent='That gymnastics time is no longer listed. Select a current class.';
    }catch{
      loading=false;selected=null;
      $('#gym-pick').innerHTML='<p>We couldn’t load gymnastics times. You can still book Pilates directly.</p><button class="co-link" id="retry-gym" type="button">Retry Jackrabbit</button>';
      $('#retry-gym').onclick=getGym;render()
    }
  }
  render();getGym();
  addEventListener('pageshow',e=>{if(e.persisted)render()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  if(location.hash==='#overlap')$('#overlap').open=true;
  if(['#sessions','#overlap','#consultations'].includes(location.hash))requestAnimationFrame(()=>$(location.hash)?.scrollIntoView({block:'start'}));
})();
