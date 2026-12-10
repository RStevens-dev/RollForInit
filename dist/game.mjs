import {tickets,scenes,totalPaths,rollDie,tier,begin,step,ending} from './engine.mjs';
const $=id=>document.getElementById(id), runBox=$('run'), board=$('board'), modal=$('modal');
const key='roll-for-init.log.v1';
let book={seen:[],ends:[]}, state=null, selected=null, busy=false, epoch=0;
try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v?.seen)&&Array.isArray(v?.ends))book={seen:[...new Set(v.seen.filter(x=>typeof x==='string'&&/^[0-5]:(?:[1-9]|1[0-9]|20)$/.test(x)))],ends:v.ends.filter(x=>typeof x==='string').slice(0,6)};}catch{}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(book));}catch{}
 $('count').textContent=book.seen.length+'/'+totalPaths;
}
persist();
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const focusRun=() => {runBox.querySelector('h2')?.focus({preventScroll:true});runBox.scrollIntoView({block:'start'});};
function choose(i){
 epoch++;busy=false;selected=i;state=null;board.hidden=true;runBox.hidden=false;render();focusRun();
}
function leave(){
 epoch++;busy=false;selected=null;state=null;runBox.hidden=true;board.hidden=false;window.scrollTo(0,0);
 $('tickets').querySelector('button')?.focus({preventScroll:true});
}
function render(){
 const ticket=tickets[selected]; if(!ticket)return;
 const top='<div class="run-top"><span class="eyebrow">'+ticket.zone+' / '+ticket.name.toUpperCase()+'</span><button data-act="queue">Ticket queue</button></div>';
 if(!state){
  runBox.innerHTML=top+'<div class="card"><span class="tag">NEW INCIDENT</span><h2 tabindex="-1">'+ticket.name+'</h2><p>'+ticket.intro+'</p><div class="roll-area"><span class="die" aria-hidden="true">?</span><div><button class="primary" data-act="opening">Roll opening d20</button><p>One roll sets the opening scene.</p></div></div></div>';return;
 }
 const path='<div class="opening"><span class="eyebrow">OPENING D20 · '+state.face+' / '+tier(state.face).toUpperCase()+'</span><p>'+ticket.beats[state.face-1]+'</p></div>';
 const stats='<div class="meters" aria-label="Current scores"><span>FIX <b>'+state.fix+'</b></span><span>HEAT <b>'+state.heat+'</b></span><span>CREDIT <b>'+state.trust+'</b></span></div>';
 const last=state.history.at(-1);const result=last?'<div class="result '+(last.result===2?'bad':'')+'"><small>'+['SUCCESS','MIXED','SETBACK'][last.result]+' · D20 '+last.face+' + '+last.bonus+' '+last.skill.toUpperCase()+' = '+last.total+'</small><p>'+last.text+'</p></div>':'';
 if(state.stage>=scenes.length){
  const [name,desc]=ending(state);
  runBox.innerHTML=top+'<div class="card"><span class="tag">INCIDENT REPORT</span><h2 tabindex="-1">'+name+'</h2><p>'+desc+'</p>'+stats+result+path+'<details class="face-detail"><summary>Review all checks</summary>'+state.history.map(x=>'<p>'+x.name+': '+x.face+' + '+x.bonus+' = '+x.total+'. '+x.text+'</p>').join('')+'</details><div class="end-actions"><button class="primary" data-act="again">Replay this ticket</button><button data-act="queue">Choose another incident</button><button data-act="copy">Copy report</button><span id="copied" role="status"></span></div></div>';return;
 }
 const scene=scenes[state.stage];
 runBox.innerHTML=top+'<div class="card"><span class="tag">CHECK '+(state.stage+1)+' OF '+scenes.length+' / '+scene.label+'</span><h2 tabindex="-1">'+scene.title+'</h2><p>'+ticket.problem+' '+scene.text+'</p>'+stats+(last?result:path)+'<div class="choices" aria-label="Choose a check">'+scene.options.map(([name,skill,hint],i)=>'<button class="choice" data-choice="'+i+'"><strong>'+name+'</strong><small>'+skill+' check · '+hint+'</small></button>').join('')+'</div>'+(last?'<details class="face-detail"><summary>Show opening scene</summary>'+path+'</details>':'')+'</div>';
}
function animated(fn,button){
 if(busy)return;
 const turn=epoch;busy=true;button.setAttribute('aria-disabled','true');
 runBox.querySelectorAll('[data-choice],[data-act="opening"]').forEach(b=>b.disabled=true);
 const face=rollDie(), die=runBox.querySelector('.die');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(die)die.textContent=face;
 setTimeout(()=>{if(turn!==epoch)return;busy=false;fn(face);render();focusRun();},motion?0:210);
}
$('tickets').innerHTML=tickets.map((t,i)=>'<button class="ticket" data-ticket="'+i+'"><span class="glyph" aria-hidden="true">'+t.icon+'</span><span><strong>'+t.name+'</strong><small>'+t.zone+' · 20 OPENINGS</small></span></button>').join('');
$('tickets').addEventListener('click',e=>{const b=e.target.closest('[data-ticket]');if(b)choose(Number(b.dataset.ticket));});
$('random').onclick=()=>choose(Math.floor(Math.random()*tickets.length));
runBox.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.act==='queue')return leave();
 if(b.dataset.act==='again')return choose(selected);
 if(b.dataset.act==='opening')return animated(face=>{state=begin(selected,face); const id=selected+':'+face;if(!book.seen.includes(id))book.seen.push(id);persist();},b);
 if(b.dataset.choice!==undefined)return animated(face=>{state=step(state,Number(b.dataset.choice),face);if(state.stage===scenes.length){const name=ending(state)[0];if(!book.ends.includes(name))book.ends.push(name);persist();}},b);
 if(b.dataset.act==='copy'){
  const report='Roll For Init | '+tickets[selected].name+' | Opening d20: '+state.face+' | '+ending(state)[0]+' | Fix '+state.fix+' / Heat '+state.heat+' / Credit '+state.trust;
  try{await navigator.clipboard.writeText(report);if($('copied'))$('copied').textContent='Report copied.';}
  catch{if($('copied'))$('copied').textContent=report;}
 }
});
function show(title,body){$('modalTitle').textContent=title;$('modalBody').innerHTML=body;if(!modal.open)modal.showModal();}
$('closeModal').onclick=()=>modal.close();
$('how').onclick=()=>show('How to play','<p>Choose an office incident. Roll a d20 to reveal one of its 20 openings, then make three decisions. Each decision rolls another d20. A natural 20 always succeeds and a natural 1 always fails.</p><p class="face-detail"><strong>Fix</strong> is progress. <strong>Heat</strong> is attention you don’t want. <strong>Credit</strong> is goodwill. Wits gets a bonus from Fix, Nerve from Credit, and Paperwork from low Heat. Each stat can change your ending.</p><p class="face-detail">Your browser remembers openings and endings you’ve discovered. Undiscovered openings stay secret.</p>');
$('logbook').onclick=()=>show('Incident logbook','<p>'+book.seen.length+' of '+totalPaths+' openings discovered. '+book.ends.length+' of 6 endings found.</p>'+tickets.map((t,i)=>{
 const faces=t.beats.map((_,f)=>book.seen.includes(i+':'+(f+1)));
 return '<div class="logrow"><strong>'+t.name+'</strong><p>'+faces.filter(Boolean).length+' / 20 openings</p><div class="faces">'+faces.map((found,j)=>'<span class="'+(found?'found':'')+'" aria-label="Roll '+(j+1)+', '+(found?'discovered':'undiscovered')+'">'+(j+1)+'</span>').join('')+'</div>'+ (faces.some(Boolean)?'<details class="face-detail"><summary>Read discovered openings</summary>'+faces.map((found,j)=>found?'<p><strong>'+ (j+1) +'.</strong> '+t.beats[j]+'</p>':'').join('')+'</details>':'')+'</div>';
}).join('')+(book.ends.length?'<div class="logrow"><strong>Endings earned</strong><p>'+book.ends.map(esc).join(' · ')+'</p></div>':''));
