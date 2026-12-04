/* Public Zenamu event links checked Dec 4, 2026. No inferred recurring dates or copied inventories.
   Times below are the date and start shown by the studio, in Vista local time. */
(function (root) {
  'use strict';
  const studio='https://app.zenamu.com/goldenhourpilates';
  const dates=[
    ['2026-12-08','521b1f19d1f734f072a24779ae02251a','a33977a5805d75b656e77048cc7b7049'],
    ['2026-12-10','d3cfff2fe4b7edc26fee1d698cb857f6','958eb2dbedae86cd1b7fa0cd7d413e52'],
    ['2026-12-15','818bfef86571f50e56bbb3db202a09a3','e6d00ef4c239b087fc7c345cf78e4ea0'],
    ['2026-12-17','37dbb76b5aa6d08cf30ed0f3603d2772','8e9f515700a4c314625304941495a4d7'],
    ['2026-12-22','b011241d17887a95f1b098c55bad8e86','fe34586fe3cadd954c6996a17684afbc'],
    ['2026-12-29','bc9273a9030463f475236cd2d9ab56ec','6d52c47ed93a67d63440983987920f09'],
    ['2027-01-05','0bb9065e79e4c95c45c1d200cf12946e','a4d4f1232a1d9b925badee239fc84787'],
    ['2027-01-07','4866afcbb9b1b82efe2421abb40c59a3','21ac9974e4cff92354a6a9e14edb4929']
  ];
  const weekday=['sun','mon','tue','wed','thu','fri','sat'];
  const sessions=dates.flatMap(([date,...ids])=>ids.map((id,i)=>({
    date, day:weekday[new Date(date+'T12:00:00Z').getUTCDay()],start:960+60*i,end:1005+60*i,url:'https://app.zenamu.com/events/'+id
  })));
  const consultations=[
    ['2026-12-16','aaf5e8ced1abb26090890234081cb78a','078ae7fa53ab6e163f34362fa55f1886','f9e41aec649a1f4ed07b203d40e89941','e93695b1792aafb1f8fab82eee53a2af'],
    ['2026-12-23','f87f78bb82d13c9190ad57f551d94f6e','a690f9ebd5041a13a9b619130b26f206','1614f7897be90aa09460d214a7d84aed','df77e65ea6c6fc39dcf8831dd888b728'],
    ['2026-12-30','c1d69755360d26cbf576c59c962a5de5','7f9dc4a8bb1fe4d45f7ea8e4230b2be1','91a033d226837ac4ee5d4aa08b94249c','5d18c3bb658d2b59d820385af11797fc']
  ].flatMap(([date,...ids])=>ids.map((id,i)=>({
    date,day:'wed',start:960+i*60,end:1020+i*60,url:'https://app.zenamu.com/events/'+id
  })));
  const pacific=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
  function upcoming(rows,now=new Date()){
    const f=Object.fromEntries(pacific.formatToParts(now).map(x=>[x.type,x.value]));
    const date=f.year+'-'+f.month+'-'+f.day;
    return rows.filter(s=>s.date>date||(s.date===date&&s.start>Number(f.hour)*60+Number(f.minute)));
  }
  const future=now=>upcoming(sessions,now),visits=now=>upcoming(consultations,now);
  function match(r,s){
    if(!r||!Number.isFinite(r.start)||!Number.isFinite(r.end)||!r.days.includes(s.day)||/coastal cruisers|parent\s*(?:&|and)\s*me/i.test(r.name))return null;
    const before=s.start-r.start,after=r.end-s.end;
    if(before<0||after<0)return null;
    return {before,after,comfortable:before>=5&&after>=5};
  }
  function label(s,long=false){
    return new Date(s.date+'T12:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',weekday:long?'long':'short',month:long?'long':'short',day:'numeric'});
  }
  const clock=m=>(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0');
  const time=s=>clock(s.start)+'–'+clock(s.end)+' PM';
  function addToClass(card,row,wantedDay){
    if(!row.days?.length||row.placement||row.end-row.start<45)return;
    const available=future().filter(s=>(!wantedDay||s.day===wantedDay)&&match(row,s)?.comfortable);
    if(!available.length)return;
    const first=available[0];
    const fit=match(row,first);
    const details=document.createElement('details');details.className='gym-fit';
    const summary=document.createElement('summary');summary.textContent='For parents · Pilates during this class';details.append(summary);
    const copy=document.createElement('p');
    copy.textContent='Adult Mat Pilates · '+label(first,true)+' · '+time(first)+'. Upstairs, '+fit.before+' min after drop-off and '+fit.after+' min before pickup.';details.append(copy);
    const book=document.createElement('a');book.href=first.url;book.target='_blank';book.rel='noopener noreferrer';
    book.textContent='Book Pilates for '+label(first)+' ↗';book.className='gym-pilates-now';details.append(book);
    if(available.length>1){
      const more=document.createElement('details'),heading=document.createElement('summary');
      heading.textContent='Other Pilates dates during class';more.append(heading);
      for(const s of available.slice(1)){
        const a=document.createElement('a');a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';
        a.textContent='Book Pilates · '+label(s)+' · '+time(s)+' ↗';more.append(a);
      }
      details.append(more);
    }
    const note=document.createElement('small');note.textContent='Separate bookings. Confirm gymnastics attendance and supervision first.';details.append(note);
    card.append(details);
  }
  const data={studio,future,visits,label,match,time,addToClass};
  if(typeof module==='object'&&module.exports)module.exports=data;
  else root.CoastalPilates=data;
})(typeof window==='undefined'?{}:window);
