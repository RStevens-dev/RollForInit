import {itemCatalog,itemInfo,presets,rollBreakdown,scenario,stageItem,ticketCatalog,ticketRun} from './qa-lab.mjs?v=active-badge-1';

export function mountLab(root,api){
 root.innerHTML=`<section class="qa-section" aria-labelledby="qaScenarioTitle">
 <h3 id="qaScenarioTitle">Scenario presets</h3>
 <p>Loading a preset or ticket replaces only this temporary copy.</p>
 <form id="qaScenarioForm"><label for="qaScenario">Start at</label><div class="qa-form-row"><select id="qaScenario"></select><button type="submit">Load scenario</button></div></form>
 </section>
 <details class="qa-section"><summary>Browse and play tickets</summary>
 <form id="qaTicketForm"><label for="qaFilter">Find a ticket</label><input id="qaFilter" type="search" autocomplete="off" placeholder="Title, group or ID">
 <label for="qaTicketPick">Ticket</label><select id="qaTicketPick" required></select>
 <p id="qaMatches" role="status"></p>
 <div id="qaPriorBlock" hidden><label for="qaPrior">Previous ticket ended</label><select id="qaPrior"><option value="closed">Closed</option><option value="handoff">Clean handoff</option><option value="open">Still open</option></select></div>
 <label id="qaChainBlock" class="qa-check"><input id="qaChain" type="checkbox" checked> Queue linked follow-ups after this ticket</label>
 <button type="submit">Play this ticket</button></form></details>
 <details class="qa-section"><summary>Set up a desk item</summary>
 <form id="qaItemForm"><label for="qaItemPick">Desk item</label><select id="qaItemPick"></select>
 <p id="qaItemInfo"></p>
 <label for="qaItemAction">Test</label><select id="qaItemAction"><option value="perk">Hold it with perk ready</option><option value="sacrifice">Equip sacrifice for next matching roll</option><option value="catch">Make its catch due now</option></select>
 <div id="qaSwapBlock" hidden><label for="qaSwap">Replace one of the six held items</label><select id="qaSwap"></select></div>
 <button type="submit">Set up item</button><p id="qaItemStatus" role="status"></p></form></details>
 <details class="qa-section"><summary>Last roll breakdown</summary><pre id="qaMath"></pre></details>`;
 const $=id=>root.querySelector('#'+id);
 const setOptions=(control, rows)=>{
  const keep=control.value;
  control.replaceChildren(...rows.map(([key,label])=>new Option(label,key)));
  if(rows.some(([key])=>key===keep))control.value=keep;
 };
 const all=ticketCatalog(),itemRows=itemCatalog();
 setOptions($('qaScenario'),Object.entries(presets));
 setOptions($('qaItemPick'),itemRows.map(([id,item])=>[id,item.name]));
 const syncTicket=()=>{
  const pick=all.find(row=>row.id===$('qaTicketPick').value);
  $('qaPriorBlock').hidden=!pick?.previous;
  $('qaChainBlock').hidden=!pick?.next;
 };
 const filter=()=>{
  const terms=$('qaFilter').value.trim().toLowerCase().split(/\s+/);
  const rows=all.filter(row=>terms.every(word=>(row.title+' '+row.group+' '+row.id).toLowerCase().includes(word)));
  setOptions($('qaTicketPick'),rows.map(row=>[row.id,row.title+' · '+row.group]));
  $('qaMatches').textContent=rows.length+' matching tickets';
  $('qaTicketForm').querySelector('button').disabled=rows.length===0;
  syncTicket();
 };
 const syncItem=()=>{
  const {desk}=api.state(),id=$('qaItemPick').value,item=itemInfo(id);
  $('qaItemInfo').textContent=item.perk+' '+item.use+(item.catch?' Catch: '+item.catch:'')+
   ' Applies to '+(item.move==='any'?'any response':item.move+' responses')+' on ordinary rolls.';
  const catchOption=$('qaItemAction').querySelector('option[value=catch]');
  catchOption.disabled=!item.catch;
  if(catchOption.disabled&&$('qaItemAction').value==='catch')$('qaItemAction').value='perk';
  $('qaSwapBlock').hidden=$('qaItemAction').value==='catch'||desk.held.length<6||desk.held.includes(id);
  setOptions($('qaSwap'),desk.held.map(key=>[key,itemInfo(key).name]));
 };
 $('qaFilter').oninput=filter;
 $('qaTicketPick').onchange=syncTicket;
 $('qaItemPick').onchange=$('qaItemAction').onchange=syncItem;
 $('qaScenarioForm').onsubmit=e=>{e.preventDefault();api.load(scenario($('qaScenario').value));};
 $('qaTicketForm').onsubmit=e=>{
  e.preventDefault();
  api.load(ticketRun($('qaTicketPick').value,{prior:$('qaPrior').value,chain:$('qaChain').checked}));
 };
 $('qaItemForm').onsubmit=e=>{
  e.preventDefault();
  const {run,phase,desk}=api.state();
  if(phase!=='ticket'||run.ended||run.entries.length>=run.deck.length){
   $('qaItemStatus').textContent='Advance to a playable ticket or load a scenario first.';return;
  }
  const id=$('qaItemPick').value,action=$('qaItemAction').value;
  const next=stageItem(desk,id,{retire:$('qaSwapBlock').hidden?null:$('qaSwap').value,action});
  if(!next)return;
  if(action==='sacrifice'&&run.entries.some(e=>e.deskPlay?.spent)){
   $('qaItemStatus').textContent='This test shift has already spent an item. Undo that roll or start another test shift.';return;
  }
  api.setDesk(next,action==='sacrifice'?id:null);
 };
 filter();syncItem();
 return ()=>{
  const {run,desk}=api.state();
  $('qaItemStatus').textContent='';
  syncItem();
  $('qaMath').textContent=rollBreakdown(run.entries.at(-1),desk);
 };
}
