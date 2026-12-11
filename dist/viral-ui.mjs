import {linkedTicket,linkedChoices} from './ticket-chains.mjs?v=chat-exit-2';
import {officeContext,localSetting,fridaySetting,timeAwareBrief} from './office-clock.mjs?v=office-story-1';
import {wildTicket,wildcardChoice} from './wild-tickets.mjs?v=chat-exit-2';
import {classicTrialId,dealTrial,trialCard} from './trial-bank.mjs?v=one-trial-1';
import {currentRules,formattedShiftCode} from './probation.mjs?v=chat-exit-2';
import {slotState} from './shift-saves.mjs?v=chat-exit-2';
import {deskFocus} from './desk-status.mjs?v=next-shift-1';
import {printerBrief,printerChoice} from './printer-trial.mjs?v=office-story-1';
import {allTickets,bank,approaches,makeSeed} from './engine.mjs?v=chat-exit-2';
import {award,packs} from './viral-content.mjs';
import {compareRuns,dailySeed,decodeChallenge,encodeChallenge,fridaySeed,rankRuns} from './challenge.mjs?v=share-preview-1';
import {done,modeName,movesOf,playable,restoreRun,resultFor} from './viral-runs.mjs?v=chat-exit-2';
import {canMakeClip,copyShareText,makeCard,makeClip,nativeShare,nativeShareAvailable,saveBlob,shareLink} from './share-media.mjs?v=share-preview-1';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ticketById=new Map(allTickets.map(x=>[x.id,x]));
const findTicket=id=>ticketById.get(id)??trialCard(id)??wildTicket(id)??linkedTicket(id);
const briefFor=(config,t)=>timeAwareBrief(config,t,config.mode==='trial'&&t.id===classicTrialId?printerBrief:t.brief);
const via=s=>decodeChallenge((String(s).match(/#c=[A-Za-z0-9_-]+/)??[])[0]);
const score=r=>r.points+' PTS · '+r.trust+' TRUST · '+r.heat+' HEAT';
const same=(a,b)=>a.seed===b.seed&&a.config?.rules===b.config?.rules&&JSON.stringify(a.deck)===JSON.stringify(b.deck);
const trialLink=new URL('./trial/',import.meta.url).href;
const urlFor=c=>new URL('./challenge/',import.meta.url).href+encodeChallenge(c);
const receiptRun=(c,moves)=>restoreRun({seed:c.seed,config:c,moves});
const short=c=>c.title??(c.mode==='pack'?packs.find(x=>x.id===c.pack)?.title:modeName(c.mode));
const signed=n=>(n>0?'+':'')+n;
export function initVirality({show,start,getRun,findSaved,getTrial,hasVisitorBadge=()=>false,getPhase=()=>'ticket',isTesting=()=>false,getTheme}){
 let actor='You', ranking='points', shareAlias='';
 const sessions=new WeakMap();
 function session(run){
  // resolve() returns a new run object on each roll, but the config is stable.
  let value=sessions.get(run.config);
  if(!value){value={inbound:null,roster:[],polls:new Map()};sessions.set(run.config,value);}
  return value;
 }
 const chooser=(names)=>names.map((x,i)=>'<option value="'+esc(x.id)+'" '+(!i?'selected':'')+'>'+esc(x.title)+'</option>').join('');
 const opt=[...bank].sort((a,b)=>a.desk.localeCompare(b.desk)||a.title.localeCompare(b.title));
 function status(message,el=$('shareStatus')){if(el?.isConnected&&$('modal').open)el.textContent=message;}
 async function send({text,url,files=[]}){
  const field=$('manualShare'),notice=$('shareStatus');
  if(field)field.value=url;
  const r=await shareLink({text,url,files});
  if(!notice?.isConnected||!$('modal').open)return;
  if(r.method==='share'||r.method==='copy')status(r.method==='share'?'Shared.':'Link copied.',notice);
  if(r.method==='manual'&&field){
   const alreadyOpen=field.closest('details').open;
   field.closest('details').open=true;
   if(!alreadyOpen)field.focus();
   field.select();
   status('Automatic sharing wasn’t available. The link is ready to copy.',notice);
  }
 }
 function begin(config={rules:currentRules},opponent=null,{restart=false}={}){
  start(playable(config),{restart,after:r=>{if(opponent)session(r).inbound=opponent;}});
 }
 function actualRivals(run){
  const rows=[],{inbound,roster}=session(run);
  function add(name,moves){
   if(!moves)return;
   try{const r=receiptRun(run.config,moves);if(done(r)&&!rows.some(x=>x.name===name&&JSON.stringify(movesOf(x.run))===JSON.stringify(moves)))rows.push({name,run:r});}catch{}
  }
  if(inbound?.moves)add(inbound.name||'Challenger',inbound.moves);
  for(const x of inbound?.rivals??[])add(x.name,x.moves);
  for(const x of roster)add(x.name,x.moves);
  return rows.slice(0,6);
 }
 function cleanLink(text='Share this challenge link.'){
  return '<p>'+esc(text)+'</p><p id="shareStatus" role="status"></p><details class="face-detail"><summary>Show link for manual copying</summary><label for="manualShare">Link to copy</label><textarea id="manualShare" readonly></textarea></details>';
 }
 function wireShare(c,msg){
  $('manualShare').value=urlFor(c);
  $('shareNow').onclick=()=>send({text:msg,url:urlFor(c)});
 }
 function intro(c,{direct=false,previewCopy,interview=false}={}){
  if(c.mode==='trial'&&!interview)c={...c,trialReplay:true};
  let run;try{run=playable(c);}catch{show('Challenge unavailable','<p>This link names tickets that are not in this version of the game.</p>');return;}
  const t=findTicket(run.deck[0]);
  let receipt=null;
  if(c.review?.[3]===run.deck.length)receipt=c.review;
  else if(Array.isArray(c.moves)){
   try{const received=receiptRun(c,c.moves);if(done(received)){const v=resultFor(received);receipt=[v.grade,v.closed,received.entries.length,received.deck.length];}}catch{}
  }
  const hasReceipt=!!receipt;

  if(c.scene!==undefined){poll(c,run);return;}
  const prior=findSaved(run);
  if(direct&&prior&&!hasReceipt){begin(c,c);return;}
  const cta=prior?(slotState(prior)==='review'?'View saved review':'Resume saved shift'):hasReceipt?'Play the same shift':run.deck.length===1?'Play this ticket':'Accept this shift';
  const report=hasReceipt?'<section class="incoming-review"><p class="eyebrow">Shared result</p><h3>'+esc(receipt[0]==='PASS'&&receipt[3]===10?'Permanent badge approved':{PASS:'Shift passed',EXTEND:'Probation extended',SHADOW:'Back to shadowing',ENDED:'Shift ended early'}[receipt[0]])+'</h3><p>'+esc(c.name||'A player')+' closed <strong>'+receipt[1]+' of '+receipt[2]+'</strong> attempted tickets.</p></section>':'';
  show(short(c)??'Challenge',(hasReceipt?report:'<p>'+esc(previewCopy??c.intro??'Same tickets. Same rolls. What would you do differently?')+'</p><div class="logrow"><strong>'+esc(t.title)+'</strong>'+(c.setting!==undefined?'<p>'+esc(officeContext(c,t).label)+'</p>':'')+'<p>'+esc(briefFor(c,t))+'</p></div>')+'<div class="end-actions"><button class="primary" id="takeChallenge">'+cta+'</button>'+(hasReceipt?'<button id="importReceipt">Add to current shift</button>':'')+'</div><p id="shareStatus" role="status"></p>');
  $('takeChallenge').onclick=()=>begin(c,c);
  if($('importReceipt'))$('importReceipt').onclick=()=>addReceipt(c,getRun());
 }
 function addReceipt(c,r){
  try{
   if(!r||!same(r,playable(c))||!done(receiptRun(c,c.moves)))throw Error();
   const state=session(r);state.roster=[...state.roster,{name:c.name||'Challenger',moves:c.moves}].slice(-6);$('modal').close();compare(r);
  }catch{status('This receipt is incomplete or belongs to another shift.');}
 }
 function poll(c,run){
  const t=findTicket(run.deck[c.scene]);
  if(!t){show('Poll unavailable','<p>This ticket is not in the linked shift.</p>');return;}
  const printer=c.mode==='trial'&&t.id===classicTrialId;
  const actions=approaches.map((a,i)=>(wildcardChoice(t,a.id)??linkedChoices(t,a.id))?.action??(printer?printerChoice(a.id).action:[t.safe,t.bold,'Hand off to '+t.lead][i]));
  show('What would you do?','<p><strong>'+esc(t.title)+'</strong> · '+esc(briefFor(c,t))+'</p>'+
   (c.vote?'<p class="result">This reply voted: '+esc(actions[approaches.findIndex(a=>a.id===c.vote)])+'</p>':'<div class="share-stack">'+approaches.map((a,i)=>'<button data-vote="'+a.id+'">'+esc(actions[i])+'</button>').join('')+'</div>')+
   (c.moves?'<details><summary>Reveal the sender’s decision and result</summary><p>'+esc((()=>{try{const e=receiptRun(c,c.moves).entries[c.scene];return e?e.action+' · Rolled '+e.face+' · '+e.label:'Not yet played.';}catch{return 'Not available.';}})())+'</p></details>':'')+
   '<div class="end-actions"><button id="startFromPoll">Play the shift</button></div>'+cleanLink('Votes travel in a reply link. Nothing is submitted or tallied on a server.'));
  const ballot=makeSeed();
  $('modalBody').querySelectorAll('[data-vote]').forEach(b=>b.onclick=()=>{
   send({text:'My call: '+b.textContent,url:urlFor({...c,vote:b.dataset.vote,ballot})});
  });
  $('startFromPoll').onclick=()=>intro({...c,scene:undefined,vote:undefined});
 }
 function addPoll(c,r){
  try{
   if(!r||!same(r,playable(c))||!findTicket(r.deck[c.scene]))throw Error();
   const {polls}=session(r),k=c.ballot??encodeChallenge(c);polls.set(k,{scene:c.scene,vote:c.vote});
   const count=approaches.map(a=>[a.name,[...polls.values()].filter(x=>x.scene===c.scene&&x.vote===a.id).length]);
   show('Votes opened in this session','<p>'+esc(findTicket(r.deck[c.scene]).title)+'</p>'+count.map(([n,v])=>'<p>'+esc(n)+': <strong>'+v+'</strong></p>').join('')+'<p>Only the reply links opened here are counted.</p><button id="moreVotes">Open another reply link</button>');
   $('moreVotes').onclick=()=>importLink();
  }catch{intro(c);}
 }
 function compare(run){
  if(deskFocus(run,getPhase())==='resume'){show('Receipt added','<p>Finish your shift and open the performance review to compare scores.</p>');return;}
  let others=actualRivals(run);
  const rows=rankRuns([{name:actor,run},...others],ranking);
  const match=others.length?compareRuns(run,others[0].run):null;
  const body='<p>Results are reconstructed from shared choices, not certified. Only receipts you open or include in a group link are shown.</p>'+
   '<div class="end-actions"><label for="rankBy">Rank by</label><select id="rankBy">'+[['points','Most points'],['fixes','Most tickets closed'],['handoffs','Cleanest handoffs'],['heat','Least heat'],['trust','Most trust']].map(([id,n])=>'<option value="'+id+'" '+(ranking===id?'selected':'')+'>'+n+'</option>').join('')+'</select></div>'+
   '<ol class="rank">'+rows.map(x=>'<li><strong>'+esc(x.name)+'</strong><span>'+x.value+'</span><small>'+score(x.run)+'</small></li>').join('')+'</ol>'+
   (match?'<div class="result"><strong>Against '+esc(others[0].name)+'</strong><p>'+signed(match.points)+' points · '+signed(match.trust)+' trust · '+signed(match.heat)+' heat</p>'+
     (match.difference?'<p>'+esc(match.difference.ours.title)+': you chose '+esc(match.difference.ours.action)+'; they chose '+esc(match.difference.theirs.action)+'.</p>':'')+'</div>':'')+
   '<div class="end-actions"><button id="joinGroup">Open a result link</button><button id="sendGroup">Share this scoreboard</button><button id="freshDuel">Create a rematch link</button></div>'+cleanLink('A group link contains up to six included receipts. No live syncing.');
  show('Same Shift scoreboard',body);
  $('rankBy').onchange=e=>{ranking=e.target.value;compare(run);$('rankBy').focus();};$('joinGroup').onclick=()=>importLink();
  $('sendGroup').onclick=()=>send({text:'Compare our office shift',url:urlFor({...run.config,rivals:[...(done(run)?[{name:actor,moves:movesOf(run)}]:[]),...others.map(x=>({name:x.name,moves:movesOf(x.run)}))].slice(0,6)})});
  $('freshDuel').onclick=()=>send({text:'Rematch: same new tickets and rolls, different decisions.',url:urlFor({...run.config,seed:makeSeed()})});
 }
 function importLink(){
  show('Open a challenge or result link','<form id="importForm"><label for="challengeInput">Paste the link (or a copied share message)</label><textarea id="challengeInput" required maxlength="4600"></textarea><button class="primary">Open link</button></form><p id="shareStatus" role="status"></p>');
  $('challengeInput').addEventListener('input',()=>{$('challengeInput').removeAttribute('aria-invalid');$('challengeInput').removeAttribute('aria-describedby');status('');});
  $('importForm').onsubmit=e=>{
   e.preventDefault();const c=via($('challengeInput').value);
   if(!c){const field=$('challengeInput');field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby','shareStatus');status('That doesn’t look like a No Experience Preferred challenge link.');field.focus();return;}
   if(c.vote){addPoll(c,getRun());return;}
   if(c.moves&&getRun()){
    try{if(same(getRun(),playable(c))&&done(receiptRun(c,c.moves))){addReceipt(c,getRun());return;}}catch{}
   }
   intro(c);
  };
 }
 function sharePanel(run,kind){
  if(isTesting())return;
  const v=done(run)?resultFor(run):null,e=run.entries.at(-1),at=run.entries.length-1;
  if(kind==='review'&&!v||kind==='ticket'&&!e)return;
  const own=kind!=='invite',hired=kind==='review'&&run.deck.length===10&&v?.grade==='PASS';
  const card={kind:hired?'badge':kind==='invite'?'challenge':kind,theme:getTheme(),code:run.config.mode==='trial'||run.config.carry?null:formattedShiftCode(run),
   title:kind==='invite'?'Survive my shift.':kind==='review'?(hired?'Permanent badge approved':v.title):e.title,
   subtitle:kind==='invite'?'THE SAME SHIFT CHALLENGE':kind==='review'?(hired?'HIRED / IT SERVICE DESK':award(run)):e.label,
   quote:kind==='review'?v.note:kind==='ticket'?e.summary:'',face:kind==='ticket'?e.face:null,
   badgeRecord:hired?v.closed+' OF '+run.entries.length+' TICKETS CLOSED':'',score:kind==='review'?score(run):''};
  const c={...run.config,...(own?{moves:movesOf(run)}:{}),...(kind==='ticket'?{scene:at}:{}),
   ...(kind==='review'?{review:[v.grade,v.closed,run.entries.length,run.deck.length]}:{})};
  const heading=kind==='invite'?'Share a challenge':kind==='review'?(hired?'Share your badge':'Share your review'):'Share this ticket';
  const teaser=kind==='invite'?'Same tickets. Same dice. Beat my shift.':kind==='review'?(hired?'They hired me anyway. Can you survive my first shift?':'My probation review: '+v.title+'. Can you beat it?'):'I rolled '+e.face+' on '+e.title+'. What would you do?';
  const imageName=hired?'permanent-badge.png':kind==='invite'?'shift-challenge.png':kind==='review'?'shift-review.png':'ticket-receipt.png';
  const detailName=kind==='invite'?'challenge card':'receipt';
  show(heading,
   '<div class="share-desk"><figure class="share-preview"><div class="share-preview-frame"><div class="share-preview-fallback" id="sharePreviewFallback"><strong>'+
    esc(card.title)+'</strong><span>'+esc(card.subtitle)+'</span></div><img id="sharePreviewImage" alt="'+esc(card.title+' — image preview')+'" width="1080" height="1080" hidden></div><figcaption>Image preview</figcaption></figure>'+
   '<div class="share-primary-actions"><p>'+ (kind==='ticket'?'Send the ticket so a friend can make their call.':kind==='invite'?'Your friend gets the same tickets and rolls.':'Friends can see your result and play the same shift.')+'</p>'+
    '<div class="share-stack"><button type="button" class="primary" id="shareCopyLink">Copy link</button><button type="button" id="shareNow" hidden>Share link…</button><button type="button" id="imageSave" disabled>Save image</button></div>'+
    '<p id="shareStatus" class="share-status" role="status"></p></div></div>'+
   (own?'<details class="share-disclosure"><summary>Add a nickname</summary><label for="alias">Nickname (optional)</label><input id="alias" maxlength="28" autocomplete="off" value="'+esc(shareAlias)+'" placeholder="Anonymous"><p class="share-help">This name goes in the link, not on the image.</p></details>':'')+
   '<details class="share-disclosure"><summary>Read the '+detailName+' as text</summary>'+
   '<p><strong>'+esc(card.title)+'</strong></p><p>'+esc(card.subtitle)+'</p>'+
   (card.face?'<p>D20 roll: '+esc(card.face)+'</p>':'')+
   (card.badgeRecord?'<p>'+esc(card.badgeRecord)+'</p>':'')+(card.quote?'<p>'+esc(card.quote)+'</p>':'')+
   (card.score?'<p>'+esc(card.score)+'</p>':'')+(card.code?'<p>Shift code: '+esc(card.code)+'</p>':'')+'</details>'+
   '<details class="share-disclosure" id="shareMore"><summary>More sharing options</summary>'+
   '<div class="action-bar"><button type="button" id="imageShare" hidden>Share image…</button>'+
   (kind==='ticket'&&canMakeClip()?'<button type="button" id="clipSave">Save roll video</button>':'')+'</div>'+
   '<label for="manualShare">Link to copy</label><textarea id="manualShare" rows="2" readonly spellcheck="false"></textarea></details>');
  const dialog=$('modal'),field=$('manualShare'),notice=$('shareStatus'),img=$('sharePreviewImage');
  const alias=$('alias'),save=$('imageSave'),imageShare=$('imageShare');
  const link=()=>urlFor({...c,...(own&&shareAlias?{name:shareAlias}:{})});
  const data=()=>({title:'No Experience Preferred',text:teaser,url:link()});
  function updateLink(){
   shareAlias=(alias?.value??shareAlias).trim().replace(/[\x00-\x1f\x7f]/g,'').slice(0,28);
   if(shareAlias)actor=shareAlias;
   field.value=link();
   $('shareNow').hidden=!nativeShareAvailable(data());
  }
  updateLink();
  if(alias)alias.oninput=updateLink;
  $('shareCopyLink').onclick=async()=>{
   updateLink();
   if(await copyShareText(field.value)){status('Link copied.',notice);return;}
   if(!field.isConnected||!dialog.open)return;
   $('shareMore').open=true;
   field.focus();field.select();status('Clipboard unavailable. The link is selected for copying.',notice);
  };
  $('shareNow').onclick=async()=>{
   const result=await nativeShare(data());
   if(result==='shared')status('Link shared.',notice);
   else if(result==='unavailable')status('Share menu unavailable. Use Copy link instead.',notice);
  };
  let previewURL;
  dialog.addEventListener('close',()=>{if(previewURL)URL.revokeObjectURL(previewURL);},{once:true});
  Promise.resolve().then(()=>makeCard(card)).then(blob=>{
   if(!img.isConnected||!dialog.open)return;
   previewURL=URL.createObjectURL(blob);img.src=previewURL;img.hidden=false;
   $('sharePreviewFallback').hidden=true;
   save.disabled=false;
   save.onclick=()=>{saveBlob(blob,imageName);status('Image saved.',notice);};
   const file=new File([blob],imageName,{type:blob.type}),fileData={title:card.title,files:[file]};
   imageShare.hidden=!nativeShareAvailable(fileData);
   imageShare.onclick=async()=>{
    const result=await nativeShare(fileData);
    if(result==='shared')status('Image shared.',notice);
    else if(result==='unavailable')status('Image sharing unavailable. Use Save image instead.',notice);
   };
  }).catch(()=>status('Image preview unavailable. You can still copy the link.',notice));
  if($('clipSave'))$('clipSave').onclick=async()=>{const b=$('clipSave');if(b.getAttribute('aria-disabled')==='true')return;b.setAttribute('aria-disabled','true');status('Recording a short, captioned clip…',notice);try{const clip=await makeClip(card);saveBlob(clip,'no-experience-preferred-roll.webm');status('Video saved.',notice);}catch(e){status(e.message,notice);}finally{b.removeAttribute('aria-disabled');}};
 }
 function deckBuilder(){
  const selects=[0,1,2].map((i)=>'<label for="build'+i+'">Ticket '+(i+1)+'</label><select id="build'+i+'">'+chooser([...opt.slice(i),...opt.slice(0,i)])+'</select>').join('');
  show('Build a three-ticket shift','<form id="buildForm"><label for="buildTitle">Title</label><input id="buildTitle" maxlength="72" placeholder="Copy room catastrophe"><label for="buildIntro">Opening line (optional)</label><textarea id="buildIntro" maxlength="200"></textarea>'+selects+'<div class="end-actions"><button class="primary">Preview challenge</button></div></form><p id="shareStatus" role="status"></p>');
  $('buildForm').onsubmit=e=>{
   e.preventDefault();const ids=[0,1,2].map(i=>$('build'+i).value);
   if(new Set(ids).size!==3){status('Pick three different tickets.');return;}
   const c={mode:'custom',rules:currentRules,seed:makeSeed(),setting:localSetting(),tickets:ids,title:$('buildTitle').value.trim()||'My three-ticket challenge',intro:$('buildIntro').value.trim().replace(/[\x00-\x1f\x7f]/g,' ')};
   show(c.title,'<p>'+esc(c.intro)+'</p><ol>'+ids.map(id=>'<li>'+esc(ticketById.get(id).title)+'</li>').join('')+'</ol><div class="end-actions"><button class="primary" id="shareNow">Share challenge link</button><button id="buildPlay">Play this shift</button></div>'+cleanLink('The link contains the entire challenge. There is nothing to publish.'));
   wireShare(c,'I built you a three-ticket shift.');
   $('buildPlay').onclick=()=>intro(c);
  };
 }
 function freshTrial(){
  const seed=makeSeed();
  return {mode:'trial',rules:currentRules,seed,tickets:[dealTrial(seed)],setting:localSetting()};
 }
 function offerFirstTrial({preview=false}={}){
  const prior=getTrial();
  if(slotState(prior)==='resume'){start(prior.run);return;}
  // The generic entry points are onboarding, not a new-trial queue.
  // Explicit challenge and replay links are handled separately.
  const active=getRun();
  if(prior||hasVisitorBadge()||(active&&!active.config?.trialReplay))return;
  const config=freshTrial();
  if(preview)intro(config,{interview:true,previewCopy:'One ticket, one decision, one roll. Consider it your interview.'});
  else begin(config);
 }
 $('trial').onclick=()=>offerFirstTrial();
 function startScheduled(action){
  if(action==='daily')begin({mode:'daily',rules:currentRules,seed:dailySeed(),title:'The Daily Shift',setting:localSetting()});
  else if(action==='friday')begin({mode:'friday',rules:currentRules,seed:fridaySeed(),title:'Friday at 4:57',setting:fridaySetting,intro:'Three tickets between you and the weekend.'});
 }
 $('create').onclick=deckBuilder;$('import').onclick=()=>importLink();
 $('shareTrial').onclick=()=>{
  show('Invite a new player','<p>One surprise ticket. One choice. One roll.</p><button id="shareNow" class="primary">Share trial link</button>'+cleanLink());
  $('manualShare').value=trialLink;$('shareNow').onclick=()=>send({text:'Can you handle your first support ticket in one roll?',url:trialLink});
 };
 function acceptDirect(){
  if(isTesting())return;
  const c=decodeChallenge(location.hash);
  if(c){intro(c,{direct:true});return;}
  if(location.hash.startsWith('#c=')){show('Challenge link unavailable','<p>The link is incomplete or not recognized. You can pick up your own shift from the desk.</p>');return;}
  if(location.pathname==='/trial/'||location.pathname==='/trial')offerFirstTrial({preview:true});
 }
 window.addEventListener('hashchange',acceptDirect);
 acceptDirect();
 return {sharePanel,compare,startScheduled,startFull:(trialIntro,carry)=>begin({rules:currentRules,wild:true,wildEdition:2,queue:true,queueOwned:true,keepsakes:true,setting:localSetting(),trialIntro,carry}),startCode:config=>begin(config),replayLink:run=>urlFor(run.config),spectator(){
  const on=document.documentElement.classList.toggle('spectator');
  document.querySelectorAll('[data-act="spectator"]').forEach(x=>x.setAttribute('aria-pressed',String(on)));
 }};
}
