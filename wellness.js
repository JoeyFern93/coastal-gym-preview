/* Adult services only. No child or gymnastics schedule is loaded on this page. */
(() => {
  'use strict';
  const {studio,label,time,future,visits}=window.CoastalPilates;
  const $=s=>document.querySelector(s);
  const query=new URLSearchParams(location.search);
  const visit=query.get('service')==='consultations'||location.hash==='#consultations';
  const calendar=visit?'https://app.zenamu.com/coastal-adult-wellness-center?tab=schedule':studio;
  const service=visit?'Consultation':'Pilates';
  const weekday=[['','All dates'],['tue','Tuesdays'],['thu','Thursdays']];
  let filter='';
  // A former schedule link can still be bookmarked. Never display or reuse a child's class selection.
  const cleanURL=new URL(location.href);
  for(const key of ['slot','start','end','day'])cleanURL.searchParams.delete(key);
  if(cleanURL.hash==='#overlap')cleanURL.hash='#sessions';
  if(cleanURL.href!==location.href)history.replaceState(history.state,'',cleanURL);

  document.title=(visit?'Wellness appointments':'Adult Wellness')+' | Coastal Gymnastics Academy · Preview';
  $('#main').innerHTML=`
    <nav class="wrap wellness-types" aria-label="Adult Wellness services">
      <a href="wellness.html" ${!visit?'aria-current="page"':''}>Mat Pilates</a>
      <a href="wellness.html?service=consultations" ${visit?'aria-current="page"':''}>Consultations</a>
    </nav>
    <section class="wrap ${visit?'visit-intro':'well-top'}">
      <div>
        <p class="eyebrow">Adult Wellness · Vista</p>
        <h1>${visit?'Consultation <span>and Treatment</span>':'Golden Hour <span>Mat Pilates</span>'}</h1>
        <p>${visit?'NIKS Medical Spa · 60 minutes<span class="visit-address">1281 Liberty Way, Suite B</span>':'45 minutes · All levels · Upstairs at Coastal'}</p>
        <div class="well-actions"></div>
        ${visit?'<a class="well-appointment" href="https://app.zenamu.com/coastal-adult-wellness-center/appointments" target="_blank" rel="noopener noreferrer">Other appointment options ↗</a>':''}
      </div>
      ${visit?'':'<img src="studio.webp" alt="Mats in the upstairs Pilates studio at Coastal" width="1206" height="2117" fetchpriority="high">'}
    </section>
    <section class="wrap book-wrap" id="sessions">
      <div class="well-head"><h2>${visit?'Consultation times':'Pilates schedule'}</h2><a href="${calendar}" target="_blank" rel="noopener noreferrer">Live calendar ↗</a></div>
      <p class="well-muted">Pacific time. Confirm availability and finish booking in Zenamu.</p>
      ${visit?'':`<div class="well-filters" role="group" aria-label="Filter Pilates by weekday">${weekday.map(([id,name])=>`<button type="button" data-when="${id}" aria-pressed="${!id}">${name}</button>`).join('')}</div>`}
      <div id="sessions-list" class="${visit?'visit-days':'pilates-days'}" aria-live="polite"></div>
      <p class="well-muted well-source">Times checked December 4, 2026. Check Zenamu for changes and additional dates.</p>
      <a href="${calendar}" target="_blank" rel="noopener noreferrer" class="text-link">See the full live schedule ↗</a>
    </section>
    ${visit?'':`<section class="wrap well-end"><div><p class="eyebrow">Before you come</p><h2>Upstairs at Coastal</h2><p>Golden Hour Pilates leads a low-impact mat class at 1281 Liberty Way, Suite B, Vista.</p></div></section>`}`;
  function render(){
    const rows=visit?visits():future().filter(s=>!filter||s.day===filter);
    const groups=rows.reduce((acc,s)=>{(acc[s.date]||=[]).push(s);return acc},{});
    const next=rows[0];
    $('.well-actions').innerHTML=next?`<a class="button well-book" target="_blank" rel="noopener noreferrer" href="${next.url}"><span>Book ${service} ↗</span><small>${label(next)} · ${time(next)}</small></a><a href="#sessions" class="text-link" id="dates-jump">See times ↓</a>`:`<a class="button" href="${calendar}" target="_blank" rel="noopener noreferrer">See new ${service} dates ↗</a>`;
    document.querySelectorAll('[data-when]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.when===filter)));
    $('#sessions-list').innerHTML=next?Object.values(groups).map(group=>`
      <article class="well-day">
        <h3>${label(group[0],true)}</h3>
        ${group.map(s=>`<div class="well-session">
          <strong>${time(s)}</strong>
          <a class="button" href="${s.url}" target="_blank" rel="noopener noreferrer" aria-label="Book ${service}, ${label(s,true)}, ${time(s)} in Zenamu">Book ${service} ↗</a>
        </div>`).join('')}
      </article>`).join(''):'<p>Check the live calendar for more dates.</p>';
  }
  document.querySelectorAll('[data-when]').forEach(b=>b.onclick=()=>{filter=b.dataset.when;render()});
  render();
  addEventListener('pageshow',e=>{if(e.persisted)render()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)render()});
  if(location.hash==='#sessions')requestAnimationFrame(()=>$('#sessions').scrollIntoView({block:'start'}));
})();
