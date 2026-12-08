/* Sample scheduling rules stay separate from Coastal’s public request pages. */
(()=>{
'use strict';
const {$,root,page,fmt,at,select,date,esc}=CoastalDemo;
const {plus,closed,list,changing,review,conflict,when}=Practice;
const today=CoastalDemo.today;
const party=page==='parties',kind=party?'party':'lesson',prior=changing(kind);
const weekday=d=>date(d).getDay();
const start=party?plus(today,7+((6-weekday(plus(today,7))+7)%7)):plus(today,1);
const last=plus(start,party?7*15+1:55);
const initial=prior?.day||start;
const real=party?'birthdayparties':'privatelessons';
const desc=party?'Coaches lead 75 minutes of gymnastics, then you have 45 minutes in the party room for cake. Choose a weekend to compare prices.':'Choose a skill and see when a coach and the gym floor are both free. Private lessons take place outside recreational classes.';
root.innerHTML=`<section class="wrap booking-head"><div><p class="eyebrow">Coastal Gymnastics · Vista</p><h1>${party?'Birthday parties':'Private lessons'}</h1><p>${desc}</p></div><img alt="" src="assets/${party?'cake':'beam'}.svg"></section>
<section class="wrap co-space" id="choose">
<div class="demo-line booking-alert"><span><b>Practice booking</b> · Example availability only. Nothing is sent or charged.</span><a href="https://www.coastalgym.com/${real}" target="_blank" rel="noopener noreferrer">Open Coastal’s real ${kind} request form</a></div>
<div id="change-note"></div><div class="book-layout"><div class="co-box setup"><h2>${party?'How many kids?':'What would you like to work on?'}</h2>
${party?`<label class="co-field">Gymnasts, including the birthday child<input id="kids" value="${prior?.count||12}" inputmode="numeric" type="number" min="1" max="30" step="1" required></label><div id="pricing" aria-live="polite"></div><p class="co-note">Sunday adds $200. Kids 26–30 are $25 each. The maximum is 30.</p>`:
select('focus','Lesson focus',['Meet preparation','Cartwheels and tumbling','Balance beam','Bars','Help choosing a skill'].map(x=>[x,x]),prior?.goal)+
'<fieldset class="durations"><legend>One gymnast</legend>'+[30,60].map(n=>'<label><input type="radio" name="length" value="'+n+'" '+((prior?prior.end-prior.start===n:n===30)?'checked':'')+'>'+n+' minutes · $'+(n===30?40:70)+'</label>').join('')+'</fieldset><p><b>Coach Sam · Sample coach</b><br>Recreational gymnastics and meet preparation</p><details class="answer"><summary>Coming with a friend?</summary><p>For two gymnasts, a shared lesson costs $55 for 30 minutes or $90 for an hour. <a href="https://www.coastalgym.com/privatelessons" target="_blank" rel="noopener noreferrer">Request a shared lesson with Coastal</a>.</p></details>'}
<label class="co-field">Start looking from<input type="date" id="start-day" min="${start}" max="${last}" value="${initial}"></label><p class="co-note">${party?'This demo shows weekends at least a week ahead.':'The demo shows the next eight weeks.'} Times are Pacific.</p></div>
<section class="co-box schedule-box"><p class="eyebrow">Sample availability · Pacific time</p><div class="schedule-top"><h2>${party?'Compare weekends':'Choose a time'}</h2><label class="co-check"><input type="checkbox" id="free">Open only</label></div>
<div class="range-controls"><button class="co-link" id="prior">Earlier</button><b id="range"></b><button class="co-link" id="more">Later</button></div>
<div id="choices" aria-live="polite"></div><div id="summary" tabindex="-1"></div></section></div>
<div id="mine" class="co-box saved-bookings"></div>
<div class="booking-help"><h2>${party?'What’s included?':'Getting ready for a lesson'}</h2>
${party?'<p>Coastal provides coaches, tables, chairs, a refrigerator and a freezer. Bring food, drinks, plates, utensils and table coverings. Guests need a signed waiver. Set up no more than 30 minutes early.</p><p>A $50 nonrefundable deposit is due when you book. The final headcount and balance are due one week before the party.</p>':'<p>Arrive in fitted athletic clothing with hair tied back. Bring water and let the coach know which skill or routine you’d like to practice. For an actual lesson, Coastal will confirm your rate, coach and time.</p>'}
<a class="text-link" href="tel:+17605990871">Questions? Call (760) 599-0871</a></div></section>`;
const pageDays=party?14:5, endOffset=party?8:4;
function period(ds){return party?plus(ds,weekday(ds)===0?-1:(6-weekday(ds))):ds}
let cursor=period(initial),pick=null;
const num=()=>party?Number($('#kids').value):1;
const valid=()=>Number.isInteger(num())&&num()>0&&num()<=30;
const duration=()=>party?120:+$('input[name=length]:checked').value;
const price=()=>num()<=12?400:num()<=16?425:num()<=20?500:550+Math.max(0,num()-25)*25;
const cost=day=>party?price()+(weekday(day)===0?200:0):duration()===30?40:70;
const usd=n=>'$'+n.toLocaleString('en-US');
function make(day,t){
 const end=t+duration(),charge=cost(day),goal=party?'':$('#focus').value;
 return {kind,day,start:t,end,cost:charge,count:num(),goal,label:party?'Gymnastics birthday party':'Private lesson with Coach Sam',
 note:party?num()+(num()===1?' gymnast · ':' gymnasts · ')+usd(charge)+' total · $50 demo deposit':goal+' · '+duration()+' minutes · '+usd(charge),
 prep:party?'Gym until '+at(t+75)+', then cake until '+at(end)+'. Set up from '+at(t-30)+'.':'Bring water and check in at the front desk. Your coach will meet you there.'};
}
function status(r){
 if(closed(r.day))return 'Closed';
 if(conflict(r))return 'Booked';
 if(party){
 const i=Math.floor((Date.parse(r.day)-Date.parse(start))/604800000);
 if(i%5===3||i%5===0&&[780,750].includes(r.start)||i%5===1&&r.start===600)return 'Booked';
 if(i%5===4&&r.start===930)return 'Check with desk';
 }else{
 if(weekday(r.day)===0||weekday(r.day)===6)return 'No lessons';
 const busy=weekday(r.day)%2===0?[630,780]:[600,810];
 if(busy.some(b=>r.start<b+30&&r.end>b))return 'Booked';
 }
 return 'Open';
}
function times(day){
 if(party)return weekday(day)===6?[780,930]:[600,750];
 if([0,6].includes(weekday(day)))return [];
 return [570,600,630,660,750,780,810,840].filter(t=>t+duration()<=(t<720?720:900));
}
function next(){
 for(let day=plus(cursor,endOffset+1);day<=last;day=plus(day,1)){
 if(party&&![0,6].includes(weekday(day)))continue;
 if(times(day).some(t=>status(make(day,t))==='Open'))return day;
 }return '';
}
function render(){
 const change=changing(kind);
 $('#change-note').innerHTML=change?'<p class="demo-line">Changing '+when(change)+'. Your previous time stays reserved until you confirm a new one.</p>':'';
 if(party)$('#pricing').innerHTML=valid()?'<p class="money">'+usd(price())+' <small>Saturday</small></p><p><b>'+usd(price()+200)+' Sunday</b> · '+(num()<=16?2:3)+' coaches</p>':'<p role="alert">Choose 1–30 gymnasts. For a larger group, <a href="tel:+17605990871">call the front desk</a>.</p>';
 $('#prior').disabled=cursor<=start;$('#more').disabled=plus(cursor,pageDays)>last;
 const stop=plus(cursor,endOffset)>last?last:plus(cursor,endOffset);
 $('#range').textContent=[cursor,stop].map(d=>fmt(d,{month:'short',day:'numeric'})).join(' – ');
 const free=$('#free').checked;
 let html='',any=false;
 for(const k of party?[0,1,7,8]:[0,1,2,3,4]){
 const day=plus(cursor,k);if(day>last)break;if(day<$('#start-day').value)continue;
 const closedDay=closed(day),opts=closedDay?[]:times(day).map(t=>make(day,t));
 const open=opts.filter(x=>status(x)==='Open').length;
 if(open)any=true;
 if(!open&&free)continue;
 const why=closedDay?'Closed':!opts.length?'No lessons':open?open+' open':opts.some(x=>status(x)==='Check with desk')?'Ask the desk':'Fully booked';
 html+=`<div class="slotday"><div><b>${fmt(day,{weekday:'short',month:'short',day:'numeric'})}</b> <span class="availability ${open?'yes':''}">${why}</span></div>
 <div class="slotgrid">${opts.filter(r=>!free||status(r)==='Open').map(r=>`<button data-date="${r.day}" data-start="${r.start}" aria-pressed="${pick?.day===day&&pick?.start===r.start}" aria-label="${fmt(day)} ${at(r.start)}, ${status(r)}" ${status(r)!=='Open'||!valid()?'disabled':''}>${at(r.start)}<small>${status(r)==='Open'?usd(r.cost)+' · Open':status(r)}</small></button>`).join('')}</div></div>`;
 }
 if(!any){const alt=next();html='<div class="demo-line">No open times here. '+(alt?'<button class="co-link" data-alt="'+alt+'">See '+fmt(alt)+'</button>':'Try earlier dates or contact the front desk.')+'</div>'+html}
 $('#choices').innerHTML=html;
 $('#mine').innerHTML='<h2>Your practice bookings</h2>'+list(kind);
 $('#mine').hidden=!$('#mine').querySelector('article');
 summary();
}
function summary(){
 const box=$('#summary');
 box.hidden=!pick||!valid();
 if(box.hidden){box.replaceChildren();return}
 const r=make(pick.day,pick.start);
 box.innerHTML=`<p class="eyebrow">Your selection</p><h3>${when(r)}</h3><p>${esc(r.note)}</p><p>${party?'Balance of '+usd(r.cost-50)+' due '+fmt(plus(r.day,-7))+' with your final headcount.':'Coach Sam · One gymnast'}</p><button id="review" class="button">${party?'Review party details':'Review lesson'}</button>`;
 $('#review').onclick=()=>review(r,party?'<p>$50 nonrefundable deposit at booking. The remaining '+usd(r.cost-50)+' and guest count are due '+fmt(plus(r.day,-7))+'.</p>':'<p>One gymnast · Confirm your focus and lesson length before reserving this time.</p>',()=>valid()&&status(r)==='Open');
}
function go(ds){pick=null;cursor=ds<start?start:ds;$('#start-day').value=cursor;render()}
$('#prior').onclick=()=>go(plus(cursor,-pageDays));
$('#more').onclick=()=>go(plus(cursor,pageDays));
$('#start-day').onchange=e=>{if(e.target.value&&e.target.checkValidity()){const chosen=e.target.value;go(period(chosen));e.target.value=chosen;if(chosen!==cursor)render()}else{pick=null;$('#summary').hidden=true;$('#choices').innerHTML='<p>Choose a date within the displayed booking window.</p>';e.target.reportValidity()}};
$('#free').onchange=()=>{pick=null;render()};
if(party)$('#kids').oninput=()=>{if(!valid())pick=null;render()};
else{$('#focus').onchange=summary;document.querySelectorAll('[name=length]').forEach(el=>el.onchange=()=>{pick=null;render()})}
$('#choices').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.alt)return go(period(b.dataset.alt));
 pick={day:b.dataset.date,start:+b.dataset.start};
 $('#choices').querySelectorAll('button[data-date]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 summary();$('#summary').focus({preventScroll:true});$('#summary').scrollIntoView({block:'center',behavior:'instant'});
};
document.addEventListener('sample-bookings',()=>{pick=null;render()});
render();
})();
