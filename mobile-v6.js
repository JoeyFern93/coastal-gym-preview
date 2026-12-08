/* Progressive enhancement only. No browser storage, analytics or submissions. */
(() => {
  'use strict';
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const cards = $$('.program-expander');
  const compact = matchMedia('(max-width:760px)').matches;
  if (compact) cards.forEach(card => { card.open = false; });

  function showHash() {
    let id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (_) { return; }
    if(id==='start-by-age'){
      const guide=document.getElementById(id);
      if(guide){guide.open=true;guide.scrollIntoView({block:'start'});}
      return;
    }
    const card = $$('.program-card').find(item => item.id === id);
    if (!card) return;
    // A direct program link must reveal its destination even when a previous filter hid it.
    const search = document.getElementById('program-search');
    if (search) { search.value = ''; search.dispatchEvent(new Event('input', {bubbles:true})); }
    document.querySelector('[data-filter="all"]')?.click();
    const details = card.querySelector('.program-expander');
    if (details) details.open = true;
    card.scrollIntoView({block:'start', behavior:'auto'});
  }
  if (cards.length) { showHash(); addEventListener('hashchange', showHash); }
})();
