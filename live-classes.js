/* Coastal live class finder. Public feed only; no accounts, analytics or cached rows. */
(function (factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') { window.CoastalClasses=api; api.init(document); }
})(function () {
  'use strict';
  const FEED = 'https://app.jackrabbitclass.com/jr3.0/Openings/OpeningsJSON?orgID=522598';
  const DIRECT = 'https://app.jackrabbitclass.com/jr3.0/Openings/OpeningsDirect?OrgID=522598';
  const DAY_KEYS = ['mon','tue','wed','thu','fri','sat','sun'];
  const DAY_NAMES = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const clean = (value, limit = 240) => typeof value === 'string' ? value.trim().slice(0,limit) : '';
  function number(value) {
    if (value === null || value === undefined || value === '' || typeof value === 'boolean') return null;
    const n = Number(value); return Number.isFinite(n) ? n : null;
  }
  function months(value) {
    if (typeof value !== 'string' || !value) return null;
    const m = value.match(/^P(?:(\d+)Y)?(?:(\d+)M)?$/i);
    if (!m || (!m[1] && !m[2])) return null;
    return Number(m[1] || 0) * 12 + Number(m[2] || 0);
  }
  function agePart(n) {
    if (n % 12 === 0 && n >= 12) return `${n / 12} ${n === 12 ? 'year' : 'years'}`;
    return `${n} ${n === 1 ? 'month' : 'months'}`;
  }
  function ageLabel(min, max) {
    const low = months(min), high = months(max);
    if (low === null && high === null) return 'Check Class Age Requirements';
    if (low !== null && high !== null) {
      if (high < low) return 'Check Class Age Requirements';
      if (low === high) return agePart(low);
      return `${agePart(low)} to ${agePart(high)}`;
    }
    if (low !== null) return `Minimum Age: ${agePart(low)}; Check the Class Requirements`;
    return `Maximum Age: ${agePart(high)}; Check the Class Requirements`;
  }
  function minutes(value) {
    const m = typeof value === 'string' && value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!m || +m[1] > 23 || +m[2] > 59) return null;
    return +m[1] * 60 + +m[2];
  }
  function timeLabel(value) {
    const n = minutes(value);
    if (n === null) return 'Time Not Listed';
    const hour = Math.floor(n / 60);
    return `${hour % 12 || 12}:${String(n % 60).padStart(2,'0')} ${hour < 12 ? 'AM' : 'PM'}`;
  }
  function actionUrl(raw, classId) {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    try {
      const decoded = raw.trim().replace(/&amp;/gi,'&').replace(/&#0*38;/g,'&').replace(/&#x0*26;/gi,'&');
      const u = new URL(decoded);
      if (u.protocol !== 'https:' || u.hostname.toLowerCase() !== 'app.jackrabbitclass.com' || u.port || u.username || u.password) return null;
      if (!/^\/reg(?:v2)?\.asp$/i.test(u.pathname)) return null;
      const ids = u.searchParams.getAll('id');
      if (ids.length !== 1 || ids[0] !== '522598') return null;
      const preloads = [...u.searchParams].filter(([key]) => key.toLowerCase() === 'preloadclassid').map(([,value]) => value);
      if (!/^\d+$/.test(String(classId)) || preloads.length !== 1 || String(classId) !== preloads[0]) return null;
      const wl = [...u.searchParams].filter(([key]) => key.toUpperCase() === 'WL').map(([,value]) => value);
      if (wl.length !== 1 || !['0','1'].includes(wl[0])) return null;
      return {url:u.href, waitlist:wl[0] === '1'};
    } catch (_) { return null; }
  }
  function normalizeRow(row, index = 0) {
    if (!row || typeof row !== 'object') return null;
    const name = clean(row.name); if (!name) return null;
    const category1 = clean(row.category1), category2 = clean(row.category2);
    const meeting = row.meeting_days && typeof row.meeting_days === 'object' ? row.meeting_days : {};
    const days = DAY_KEYS.filter(key => meeting[key] === true);
    const openingValue = number(row.openings?.calculated_openings);
    const openings = openingValue === null ? null : Math.max(0,Math.floor(openingValue));
    const fee = number(row.tuition?.fee);
    const placement = /\blevel\s*[23]\b/i.test(name+' '+category2);
    const registration = placement ? null : actionUrl(row.online_reg_link, row.id);
    return {
      placement, id:String(row.id ?? `row-${index}`), name, category1, category2,
      program:category2 || category1 || name,
      days, dayLabel:days.length ? days.map(key => DAY_NAMES[DAY_KEYS.indexOf(key)]).join(', ') : 'Day Not Listed',
      start:minutes(row.start_time), end:minutes(row.end_time), time:`${timeLabel(row.start_time)} – ${timeLabel(row.end_time)}`,
      ages:ageLabel(row.min_age,row.max_age), minMonths:months(row.min_age), maxMonths:months(row.max_age), openings,
      fee:fee !== null && fee >= 0 ? fee : null, billing:clean(row.BillingCycle,50),
      registration,
      // Do not retain or display provider descriptions: these can contain internal/outdated remarks.
      search:[name,category1,category2].join(' ').toLocaleLowerCase('en-US')
    };
  }
  function filterRows(rows, {day = '', program = '', search = ''} = {}) {
    const query = search.trim().toLocaleLowerCase('en-US');
    return rows.filter(row => (!day || row.days.includes(day)) && (!program || row.program === program) && (!query || row.search.includes(query)))
      .slice().sort((a,b) => {
        const ad = day ? DAY_KEYS.indexOf(day) : (a.days.length ? DAY_KEYS.indexOf(a.days[0]) : 7);
        const bd = day ? DAY_KEYS.indexOf(day) : (b.days.length ? DAY_KEYS.indexOf(b.days[0]) : 7);
        return ad-bd || (a.start ?? 1440)-(b.start ?? 1440) || a.name.localeCompare(b.name);
      });
  }
  function feeLabel(row) {
    if (row.fee === null) return 'Check Current Tuition';
    const fee = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(row.fee);
    return row.billing.toLowerCase() === 'monthly' ? `${fee} / month` : row.billing ? `${fee} · ${row.billing}` : `${fee} Listed Tuition`;
  }
  // The public listing's class names identify programs consistently even when category2 is empty.
  const guides = [
    {id:'coastal-cruisers', label:'Coastal Cruisers', names:['Coastal Cruisers']},
    {id:'big-kahunas', label:'Big Kahunas', names:['Big Kahunas']},
    {id:'radical-rollers', label:'Radical Rollers', names:['Radical Rollers']},
    {id:'level-1', label:'Level 1', names:['Level 1']},
    {id:'levels-2-3', label:'Levels 2 & 3', names:['Level 2','Level 3']},
    {id:'surfin-ninjas', label:'Surfin Ninjas', names:['Surfin Ninjas']},
    {id:'tumbling', label:'Tumbling', names:['Tumbling','Tumble/Cheer']},
    {"id":"advanced-tumbling","label":"Advanced Tumbling","names":["Advanced Tumbling"]},
    {"id":"acro","label":"Acro","names":["Acro"]},
    {"id":"level-4","label":"Level 4","names":["Level 4"]}
  ];
  const cleanName = value => value.trim().replace(/\s+/g,' ').toLowerCase();
  const byId = new Map(guides.map(guide => [guide.id, guide]));
  const byName = new Map(guides.flatMap(guide => guide.names.map(name => [cleanName(name), guide.id])));
  function keyFor(row) { return byName.get(cleanName(row.name)) || 'class:' + cleanName(row.name); }

  function init(doc) {
    const get = id => doc.getElementById(id);
    const host = get('live-class-finder');
    if (!host) return;
    const program = get('live-program-filter'), weekdays = get('live-day-filter'), search = get('live-class-search');
    const allDays = get('show-all-days'), dayBar = get('weekday-bar');
    const status = get('live-class-status'), grid = get('live-class-grid'), empty = get('live-class-empty');
    const error = get('live-class-error'), refresh = get('live-class-refresh'), reset = get('live-class-reset');
    const updated = get('live-class-updated'), heading = get('route-title'), description = get('route-description');
    const placement = get('placement-panel');
    let rows = [], loaded = false, pending = false;
    let selected = '', wantedDay = '';
    function node(tag,text,cls) {
      const el = doc.createElement(tag);
      if (text !== undefined) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    }
    function option(list,value,label) {
      const opt=node('option',label); opt.value=value; list.append(opt);
    }
    function dayButton(key, target, onChoose) {
      const label = key ? DAY_NAMES[DAY_KEYS.indexOf(key)] : 'All days';
      const button = node('button');
      button.type = 'button';
      button.dataset.weekday = key;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-controls', target);
      button.append(node('span', label, 'long-day'), node('span', label.slice(0, 3), 'short-day'));
      button.addEventListener('click', () => onChoose(key));
      return button;
    }

    const daily = get('daily-list-fallback');
    const dailyDays = get('provider-days');
    const dailyFrame = get('daily-frame');
    const dailyState = get('daily-state');
    const dailyLink = get('daily-link');
    const dayLinks = new Map();
    for (const link of error.querySelectorAll('.backup-days a')) {
      const name = new URL(link.href).searchParams.get('ClassDays');
      const key = DAY_KEYS[DAY_NAMES.indexOf(name)];
      if (key) dayLinks.set(key, link.href);
    }
    const journey = window.CoastalJourney;
    const prior = journey?.prior;
    let dailyChoice = dayLinks.has(prior?.daily) ? prior.daily : '';
    if (prior) search.value = prior.search || '';
    journey?.capture(() => ({
      program: selected, day: wantedDay, search: search.value,
      daily: dailyChoice, dailyOpen: daily.open
    }));
    let firstLoad = true;
    function showDailySchedule(key) {
      if (!daily.open || !dayLinks.has(key)) return;
      if (dailyChoice === key && dailyFrame.firstElementChild) return;
      dailyChoice = key;
      const label = DAY_NAMES[DAY_KEYS.indexOf(key)];
      for (const button of dailyDays.children) {
        button.setAttribute('aria-pressed', String(button.dataset.weekday === key));
      }
      get('daily-title').textContent = label + ' · All programs';
      dailyLink.href = dayLinks.get(key);
      dailyLink.setAttribute('aria-label', 'Open ' + label + ' classes in a new tab');
      dailyState.textContent = 'Loading ' + label + ' classes…';
      const frame = node('iframe');
      frame.id = 'live-schedule-frame';
      frame.title = label + ' classes at Coastal Gymnastics Academy';
      frame.addEventListener('load', () => {
        if (frame === dailyFrame.firstElementChild) dailyState.textContent = '';
      });
      frame.src = dailyLink.href;
      dailyFrame.replaceChildren(frame);
    }
    function prepareDailyDays() {
      if (rows.some(row => row.days.includes('sun')) && !dayLinks.has('sun')) {
        const sunday = new URL(dayLinks.get('mon'));
        sunday.searchParams.set('ClassDays','Sunday');
        dayLinks.set('sun',sunday.href);
      }
      for (const key of dayLinks.keys()) {
        if (dailyDays.querySelector('[data-weekday="' + key + '"]')) continue;
        const button = dayButton(key, 'daily-table', showDailySchedule);
        button.setAttribute('aria-pressed', String(key === dailyChoice));
        dailyDays.append(button);
      }
      daily.hidden = dayLinks.size === 0;
    }
    daily.addEventListener('toggle', () => {
      if (daily.open) {
        showDailySchedule(dailyChoice || (dayLinks.has(wantedDay) ? wantedDay : 'mon'));
        const tableTop = dailyFrame.getBoundingClientRect().top;
        if (tableTop > window.innerHeight - 220) {
          window.scrollBy({top:daily.getBoundingClientRect().top - 12, behavior:'instant'});
        }
      } else {
        dailyFrame.replaceChildren();
        dailyState.textContent = '';
      }
    });
    function readRoute() {
      const url = new URL(location.href);
      let key = '';
      try { key = decodeURIComponent(url.hash.slice(1)); } catch (_) {}
      const queryKey = url.searchParams.get('program') || '';
      selected = byId.has(key) || key.startsWith('class:') ? key : byId.has(queryKey) || queryKey.startsWith('class:') ? queryKey : '';
      if(selected.startsWith('class:')) selected=byName.get(cleanName(selected.slice(6)))||selected;
      wantedDay = DAY_KEYS.includes(url.searchParams.get('day')) ? url.searchParams.get('day') : '';
    }
    function writeRoute(keepAnchor=false) {
      const url = new URL(location.href);
      if(!keepAnchor) url.hash = selected ? encodeURIComponent(selected) : '';
      if(selected) url.searchParams.set('program',selected); else url.searchParams.delete('program');
      if (wantedDay) url.searchParams.set('day',wantedDay); else url.searchParams.delete('day');
      if (url.href !== location.href) {
        try { history.replaceState(history.state,'',url.href); } catch (_) {}
      }
    }
    function showHeading() {
      const guide = byId.get(selected);
      get('family-choice').hidden = selected === 'levels-2-3';
      for (const link of doc.querySelectorAll('a[href^="programs.html"]')) {
        link.href = 'programs.html' + (wantedDay ? '?day='+wantedDay : '') +
          (guide && link.closest('.breadcrumbs') ? '#'+selected : link.hash);
      }
      const extraName = rows.find(r=>keyFor(r)===selected)?.name || selected.slice(6);
      const label = guide?.label || extraName;
      heading.textContent = selected==='levels-2-3' ? 'Levels 2 & 3 evaluations' : selected ? label+' classes' : 'Class schedule & registration';
      description.textContent = selected==='levels-2-3' ? 'Coastal places gymnasts by skill and experience.'
        : selected==='level-1' ? 'Beginner gymnastics at our Vista gym.'
        : selected ? 'Compare class times, ages and tuition at our Vista gym.' : 'Choose a program or day to see class times and availability.';
      placement.hidden = selected!=='levels-2-3';
      host.classList.toggle('evaluation-view',!placement.hidden);
      get('live-finder-title').textContent = placement.hidden ? 'Class times' : 'Times for placed gymnasts';
      const photo = doc.querySelector('.route-photo');
      const programData=window.COASTAL_CONCEPT_DATA?.programs?.find(p=>p.id===selected);
      if(photo) {
        const next=(doc.body.classList.contains('core')?'../':'')+'assets/program-'+(programData?.image || 5)+'.webp';
        if(photo.getAttribute('src')!==next) photo.setAttribute('src',next);
        photo.alt=''; // The nearby heading identifies the program. The photograph is decorative here.
      }
    }
    function prepareOptions() {
      const other = new Map();
      rows.filter(row=>!byName.has(cleanName(row.name))).forEach(row=>other.set(keyFor(row),row.name));
      program.replaceChildren();
      option(program,'','All programs');
      for (const guide of guides) option(program,guide.id,guide.label);
      for (const [key,label] of [...other.entries()].sort((a,b)=>a[1].localeCompare(b[1]))) option(program,key,label);
      // Keep a shared link meaningful if the provider stops listing that program.
      if (selected.startsWith('class:') && !other.has(selected)) option(program,selected,selected.slice(6));
      program.value=selected;
      const available = DAY_KEYS.filter(key => key === wantedDay || rows.some(row => row.days.includes(key)));
      prepareDailyDays();
      weekdays.replaceChildren();
      for (const key of ['', ...available]) {
        const button = dayButton(key, 'live-class-grid', chooseDay);
        button.disabled = !loaded;
        button.setAttribute('aria-pressed', String(wantedDay === key));
        weekdays.append(button);
      }
      dayBar.hidden = !available.length;
    }
    function chooseDay(key) {
      if (!loaded) return;
      const fromScrolledList = dayBar.getBoundingClientRect().top <= 1;
      wantedDay = key;
      dailyChoice = '';
      if (daily.open) showDailySchedule(key || 'mon');
      writeRoute();
      showHeading();
      render();
      // When the weekday bar is pinned, the first match belongs right below it.
      if (fromScrolledList) {
        const top = get('live-class-status').parentElement.getBoundingClientRect().top;
        window.scrollBy({top: top - dayBar.offsetHeight, behavior:'instant'});
      }
    }
    function render() {
      if(!loaded) return;
      const relevant = selected ? rows.filter(row=>keyFor(row)===selected) : rows;
      const filtered = filterRows(relevant,{day:wantedDay,search:search.value});
      for (const button of weekdays.children) {
        button.setAttribute('aria-pressed', String(button.dataset.weekday === wantedDay));
      }
      grid.replaceChildren();
      const fragment=doc.createDocumentFragment();
      for(const row of filtered){
        const card=node('article',undefined,'live-class-card');
        card.dataset.classId = row.id;
        card.dataset.weekday = wantedDay || row.days[0] || 'unknown';
        const topline=node('div',undefined,'live-class-card-top');
        topline.append(node('span',row.dayLabel,'class-weekday'));
        const action=row.registration;
        const state=row.placement?'Evaluation required':action?.waitlist?'Waitlist':!action?(row.openings===0?'Full':'Ask the desk'):row.openings===null?'Check availability':row.openings===0?'Check availability':row.openings+' '+(row.openings===1?'opening':'openings');
        topline.append(node('span',state,'live-availability'+(action?.waitlist?' is-waitlist':row.placement?' is-placement':'')));
        card.append(topline,node('h3',row.time.replace(' - ',' – ')),node('p',row.name,'class-name'));
        const facts=node('dl',undefined,'live-class-facts');
        for(const [label,value] of [['Ages',row.ages],['Tuition',feeLabel(row)]]){
          const item=node('div');item.append(node('dt',label),node('dd',value));facts.append(item);
        }
        card.append(facts);
        const guideData=window.COASTAL_CONCEPT_DATA?.programs?.find(p=>p.id===keyFor(row));
        if(guideData){
          const details=node('details',undefined,'class-insight');
          details.append(node('summary','What will they learn?'),node('p',guideData.desc),node('p',guideData.eligibility));
          card.append(details);
        }
        const verb=row.placement?'Arrange an evaluation':action?(action.waitlist?'Join waitlist':'Register for this class'):'Ask the front desk';
        const link=node('a',verb,'button live-class-action'+(action?.waitlist || !action?' secondary-action':''));
        link.href=action ? action.url : 'tel:+17605990871';
        if(action){link.target='_blank';link.rel='noopener noreferrer';}
        link.setAttribute('aria-label',verb+' · '+row.name+', '+row.dayLabel+', '+row.time+(action?', opens Jackrabbit separately, return to this tab when done':', call Coastal'));
        card.append(link);
        if(!row.placement && (action?.waitlist || !action || !row.openings)){
          const other=filterRows(rows.filter(r=>keyFor(r)===keyFor(row)&&r.openings>0&&r.registration&&!r.registration.waitlist&&r.id!==row.id&&r.ages===row.ages&&r.days.length));
          other.sort((a,b)=>Number(b.days.includes(wantedDay||row.days[0]))-Number(a.days.includes(wantedDay||row.days[0])) || Math.abs(a.start-row.start)-Math.abs(b.start-row.start));
          if(other.length){const alt=other[0],a=node('a','Also open · '+alt.dayLabel+' '+alt.time.split(' – ')[0],'nearby-time');a.href='classschedules.html?program='+encodeURIComponent(keyFor(row))+'&day='+alt.days[0]+'&slot='+encodeURIComponent(alt.id);card.append(a);}
        }
        window.CoastalPilates?.addToClass(card,row,wantedDay);
        fragment.append(card);
      }
      grid.append(fragment);
      const targetId=new URL(location.href).searchParams.get('slot');
      if(firstLoad && targetId&&!prior){const el=[...grid.children].find(x=>x.dataset.classId===targetId);if(el){el.classList.add('chosen-slot');requestAnimationFrame(()=>el.scrollIntoView({block:'center'}));}}
      if(window.CoastalDemo) window.CoastalDemo.offer(grid,selected,wantedDay,filtered);
      else addEventListener('DOMContentLoaded',()=>window.CoastalDemo?.offer(grid,selected,wantedDay,filtered),{once:true});
      empty.hidden=filtered.length!==0;
      allDays.hidden=!wantedDay;
      host.classList.toggle('one-day', Boolean(wantedDay));
      status.textContent=filtered.length+' '+(filtered.length===1?'class time':'class times')+(wantedDay?' on '+DAY_NAMES[DAY_KEYS.indexOf(wantedDay)]:'');
      reset.disabled=!selected&&!wantedDay&&!search.value;
    }
    async function load(){
      if(pending) return;
      pending=true;loaded=false;rows=[];grid.replaceChildren();empty.hidden=true;error.hidden=true;
      host.setAttribute('aria-busy','true');refresh.disabled=true;
      for(const el of [program,search,reset,...weekdays.children]) el.disabled=true;
      status.textContent='Checking current class times…';updated.textContent='';
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),12000);
      const slow=doc.createElement('p');
      slow.className='co-note';
      const offerDirect=setTimeout(()=>{
        const direct=doc.createElement('a');
        direct.href=DIRECT;direct.target='_blank';direct.rel='noopener noreferrer';
        direct.className='text-link';direct.textContent='Open Jackrabbit’s schedule';
        slow.append('Still checking times. ',direct,' or wait here for the class cards.');
        status.after(slow);
      },3500);
      try{
        const response=await fetch(FEED,{method:'GET',credentials:'omit',mode:'cors',cache:'no-store',headers:{Accept:'application/json'},signal:controller.signal});
        if(!response.ok) throw Error('Schedule unavailable');
        const payload=await response.json();
        if(payload?.success!==true || !Array.isArray(payload.rows)) throw Error('Schedule unavailable');
        rows=payload.rows.map(normalizeRow).filter(Boolean);
        if (!rows.length) throw Error('No class listings received');
        loaded=true;
        prepareOptions();showHeading();
        program.disabled=false;
        search.disabled=false;
        updated.textContent='Checked '+new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Los_Angeles',timeZoneName:'short'}).format(new Date());
        refresh.textContent='Refresh';
        render();
      }catch(_){
        loaded=false;
        dayBar.hidden=true;
        refresh.textContent='Try again';
        status.textContent='Couldn’t check openings';error.hidden=false;
      }finally{
        clearTimeout(offerDirect);slow.remove();clearTimeout(timer);pending=false;refresh.disabled=false;host.setAttribute('aria-busy','false');
        if (firstLoad) {
          firstLoad = false;
          if (prior?.dailyOpen) daily.open = true;
          journey?.restorePosition();
        }
      }
    }
    function syncRoute(){
      const previousDay = wantedDay;
      readRoute();writeRoute(true);prepareOptions();showHeading();
      if (previousDay !== wantedDay) {
        dailyChoice = '';
        if (daily.open) showDailySchedule(dayLinks.has(wantedDay) ? wantedDay : 'mon');
      }
      if(loaded)render();
    }
    program.addEventListener('change',()=>{
      selected=program.value;
      writeRoute();showHeading();render();
    });
    allDays.addEventListener('click',()=>{
      chooseDay('');
      weekdays.firstElementChild.focus();
    });
    search.addEventListener('input',render);
    reset.addEventListener('click',()=>{
      search.value='';program.value='';selected='';
      showHeading();chooseDay('');program.focus();
    });
    refresh.addEventListener('click',load);
    window.addEventListener('hashchange',syncRoute);
    window.addEventListener('popstate',syncRoute);
    syncRoute();
    if (prior && dayLinks.has(prior.daily)) dailyChoice = prior.daily;
    load();
  }
  return {FEED,DIRECT,months,ageLabel,timeLabel,actionUrl,normalizeRow,filterRows,feeLabel,keyFor,init};
});
