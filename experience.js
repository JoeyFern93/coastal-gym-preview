/* Local concept interactions. No analytics, submissions, accounts or stored class data. */
(()=>{'use strict';
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const toggle=$('.menu-toggle'), nav=$('.nav-wrap');
  function closeMenu(){if(!toggle||!nav)return;nav.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.textContent='Menu +';}
  toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open);toggle.textContent=open?'Close ×':'Menu +';});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('is-open')){closeMenu();toggle.focus();}});
  const navMedia=window.matchMedia('(min-width: 1051px)');navMedia.addEventListener?.('change',e=>{if(e.matches)closeMenu();});
  $$('.main-nav a').forEach(a=>a.addEventListener('click',closeMenu));
  const data=window.COASTAL_CONCEPT_DATA||{};
  const cards=$$('.program-card'), search=$('#program-search'), filters=$$('[data-filter]');
  let activeFilter='all';
  function applyFilter(){const q=(search?.value||'').trim().toLowerCase();let count=0;cards.forEach(card=>{const visible=(activeFilter==='all'||card.dataset.category===activeFilter)&&card.textContent.toLowerCase().includes(q);card.hidden=!visible;if(visible)count++;});const status=$('#program-result-count');if(status)status.textContent=`${count} ${count===1?'program':'programs'} shown`;const empty=$('#program-empty');if(empty)empty.hidden=count!==0;}
  filters.forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.filter;filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));applyFilter();}));search?.addEventListener('input',applyFilter);
  $('#reset-filters')?.addEventListener('click',()=>{activeFilter='all';if(search)search.value='';filters.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter==='all')));applyFilter();search?.focus();});
  const checked=new Set(), checks=$$('.compare-check');
  function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
  function comparison(){const area=$('#compare-section'),grid=$('#compare-grid');if(!area||!grid)return;area.hidden=checked.size===0;const jump=$('#compare-jump');if(jump)jump.hidden=checked.size===0;grid.replaceChildren();const count=$('#compare-count');if(count)count.textContent=String(checked.size);
    checked.forEach(id=>{const p=data.programs?.find(p=>p.id===id);if(!p)return;const column=el('article',undefined,'compare-column');column.append(el('h3',p.name));const dl=el('dl');[['Focus',p.desc],['Eligibility',p.eligibility],['Next step',p.next]].forEach(([label,value])=>{dl.append(el('dt',label),el('dd',value));});column.append(dl);const a=el('a',p.actionLabel||'See Schedule','text-link');a.href=p.actionUrl||'classschedules.html#'+p.id;if(p.actionUrl&&/^https?:\/\//.test(p.actionUrl)){a.target='_blank';a.rel='noopener noreferrer';}column.append(a);const remove=el('button','Remove from comparison','remove');remove.type='button';remove.addEventListener('click',()=>{checked.delete(id);checks.forEach(c=>{if(c.value===id)c.checked=false;});comparison();$('#compare-status').textContent=p.name+' removed from comparison.';const trigger=checks.find(c=>c.value===id);trigger?.focus();});column.append(el('br'),remove);grid.append(column);});}
  checks.forEach(c=>c.addEventListener('change',()=>{if(c.checked&&checked.size>=3){c.checked=false;$('#compare-status').textContent='Compare up to three programs. Remove one to add another.';return;}if(c.checked)checked.add(c.value);else checked.delete(c.value);comparison();$('#compare-status').textContent=`${checked.size} of 3 programs selected for comparison.`;}));
  if (cards.length) {
    const day = $('#program-day');
    const journey = window.CoastalJourney;
    const saved = journey?.prior;
    function scheduleLinks() {
      for (const link of $$('a[href^="classschedules.html"]')) {
        const hash = link.hash;
        const params = new URLSearchParams();
        if (day.value) params.set('day', day.value);
        if (hash && day.value) params.set('program',hash.slice(1));
        link.setAttribute('href','classschedules.html'+(params.size?'?'+params:'')+hash);
      }
    }
    const choice = saved?.day ?? new URL(location.href).searchParams.get('day');
    if ([...day.options].some(o => o.value === choice)) day.value = choice;
    day.addEventListener('change',scheduleLinks);
    $('#reset-filters')?.addEventListener('click',()=>{ day.value='';scheduleLinks(); });
    new MutationObserver(scheduleLinks).observe($('#compare-grid'),{childList:true});
    journey?.capture(() => ({
      day:day.value, search:search.value, type:activeFilter, compare:[...checked],
      expanded:cards.filter(c=>$('.program-expander',c)?.open).map(c=>c.id)
    }));
    applyFilter();
    scheduleLinks();
    if (saved) addEventListener('DOMContentLoaded',()=>{
      search.value = saved.search || '';
      filters.find(b=>b.dataset.filter===saved.type)?.click();
      for (const c of checks) {
        c.checked = saved.compare?.includes(c.value) || false;
        if(c.checked) checked.add(c.value);
      }
      for (const card of cards) {
        const d = $('.program-expander',card);
        if (d) d.open = saved.expanded?.includes(card.id) || false;
      }
      comparison(); applyFilter(); scheduleLinks(); journey.restorePosition();
    },{once:true});
  }
})();
