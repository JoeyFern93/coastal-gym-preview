/* Navigation state belongs to the current Coastal history entry only. */
(() => {
  'use strict';
  const saved = history.state?.coastal;
  const prior = saved?.url === location.href ? saved : null;
  let readControls = () => ({});
  let anchor = '';
  function save() {
    try {
      const state = { ...readControls(), url:location.href, y:scrollY, anchor };
      history.replaceState({ ...history.state, coastal:state }, '');
    } catch (_) { /* The original tab still works with history storage disabled. */ }
  }
  function restorePosition() {
    if (!prior) return;
    const restore = () => {
      const target = prior.anchor && [...document.querySelectorAll('[data-class-id]')]
        .find(el => el.dataset.classId === prior.anchor);
      if (target) target.classList.add('return-class');
      scrollTo({ top:prior.y || 0, behavior:'instant' });
      if (target && !prior.dailyOpen) {
        const bounds = target.getBoundingClientRect();
        if (bounds.bottom < 0 || bounds.top > innerHeight) {
          target.scrollIntoView({block:'center',behavior:'instant'});
        }
      }
    };
    const afterLayout = () => document.fonts.ready.then(() => requestAnimationFrame(restore));
    if (document.readyState === 'complete') afterLayout();
    else addEventListener('load',afterLayout,{once:true});
  }
  window.CoastalJourney = { prior, capture(fn) { readControls=fn; }, restorePosition };
  if (!document.querySelector('#program-day, #live-class-finder')) restorePosition();
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  // A reload can freeze its history entry before pagehide fires.
  document.addEventListener('change',save);
  document.addEventListener('input',save);
  document.addEventListener('toggle',save,true);
  document.addEventListener('click',e => { if (e.target.closest('button')) save(); });
  function help(link, separateWindow) {
    let note = document.getElementById('family-return');
    if (!note) {
      note = document.createElement('aside');
      note.id = 'family-return';
      note.setAttribute('aria-label','Returning from Jackrabbit');
      const message = document.createElement('span');
      message.setAttribute('role','status');
      const dismiss = document.createElement('button');
      dismiss.type='button';
      dismiss.textContent='Dismiss';
      dismiss.addEventListener('click',() => {
        note.hidden = true;
        if (note.trigger?.isConnected) note.trigger.focus({preventScroll:true});
      });
      note.append(message,dismiss);
      document.body.append(note);
    }
    note.trigger=link;
    note.hidden=false;
    note.firstElementChild.textContent = separateWindow
      ? 'Close the Jackrabbit window to return here.'
      : 'Switch back to this tab or use Back to return to Coastal.';
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented) return;
    const dest = new URL(link.href);
    const direct = dest.origin === 'https://app.jackrabbitclass.com';
    const portal = direct && /^\/jr[34]\.0\/ParentPortal\/Login$/i.test(dest.pathname)
      && (dest.searchParams.get('orgId') || dest.searchParams.get('orgID')) === '522598';
    const signup = direct && link.matches('.live-class-action') && /^\/reg(?:v2)?\.asp$/i.test(dest.pathname)
      && dest.searchParams.get('id') === '522598';
    anchor = signup ? link.closest('[data-class-id]')?.dataset.classId || '' : '';
    save();
    if (!portal && !signup) return;
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const desktop = matchMedia('(min-width: 850px) and (pointer:fine)').matches;
    let opened = false;
    if (desktop) {
      const width = Math.min(portal ? 620 : 820, innerWidth - 64);
      const height = Math.min(840, Math.max(480, innerHeight - 64));
      const left = Math.round(screenX + (outerWidth - width) / 2);
      const top = Math.round(screenY + (outerHeight - height) / 2);
      try {
        // Only handle the blank same-origin window. Drop its opener before navigation.
        const popup = window.open('about:blank', '_blank',
          'popup=yes,resizable=yes,scrollbars=yes,width='+width+',height='+height+',left='+left+',top='+top);
        if (popup) {
          popup.opener = null;
          popup.location.replace(dest.href);
          event.preventDefault();
          opened = true;
        }
      } catch (_) { /* Leave the original, user-activated link in place. */ }
    }
    help(link,opened);
  },true);
})();
