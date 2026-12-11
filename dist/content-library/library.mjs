import {records,groupNames,findRecords,outcomes,deskStyles,deskStyleNames} from './data.mjs?v=active-badge-1';
import {keepsakeIllustration} from '../keepsake-illustrations.mjs?v=studio-1';

const $=id=>document.getElementById(id);
const search=$('search'),select=$('group'),list=$('results'),article=$('record');
const path=(group,id)=>'#'+group+(id?'/'+encodeURIComponent(id):'');
const scopes=new Set(Object.keys(records));
const filters={tickets:{typed:'',group:''},objects:{typed:'',group:''},options:{typed:'',group:''}};
let collection='tickets',selected=null;

function el(tag,value,cls){
 const n=document.createElement(tag);
 if(value!=null)n.textContent=value;
 if(cls)n.className=cls;
 return n;
}
function link(href,label){
 const a=el('a',label);a.href=href;return a;
}
function title(id,text){
 const heading=el('h2',text);heading.id=id;heading.tabIndex=-1;return heading;
}
function restoreRoute({focus=false}={}){
 const [page,encoded]=location.hash.slice(1).split('/');
 if(page&&!scopes.has(page))return;
 const next=scopes.has(page)?page:'tickets';
 let id;
 try{id=decodeURIComponent(encoded??'');}catch{}
 const r=records[next].find(row=>row.id===id);
 if(r&&id&&!findRecords(next,filters[next].group,filters[next].typed).includes(r)){
  if(focus&&collection===next&&r.id!==selected?.id)filters[next]={typed:'',group:''};
 }
 collection=next;selected=r??null;
 search.value=filters[collection].typed;
 select.replaceChildren(new Option('All categories',''),...groupNames[collection].map(g=>new Option(g,g)));
 select.value=filters[collection].group;
 for(const a of $('collections').children){
  if(a.dataset.collection===collection)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 drawList();drawRecord();
 if(focus&&(r||page==='objects'&&id==='art-board'))focusRecord();
}
function focusRecord(){
 article.querySelector('h2')?.focus();
}
function drawList(){
 const rows=findRecords(collection,select.value,search.value);
 $('matchCount').textContent=rows.length+' matching '+(collection==='options'?'sections':collection);
 list.replaceChildren(...rows.map(row=>{
  const li=el('li'),a=link(path(collection,row.id));
  a.append(el('strong',row.title),el('span',row.group+(row.card?' · '+row.card.desk:'')));
  if(selected===row)a.setAttribute('aria-current','true');
  li.append(a);return li;
 }));
 if(!rows.length)list.append(el('li','No matches. Try a different search or category.'));
 if(collection==='objects'){
  const li=el('li'),a=link(path('objects','art-board'),'Art board: compare all three styles');
  if(location.hash===path('objects','art-board'))a.setAttribute('aria-current','true');
  li.append(a);list.prepend(li);
 }
}
function filterRecords(){
 filters[collection]={typed:search.value,group:select.value};drawList();
}
search.addEventListener('input',filterRecords);
select.addEventListener('change',filterRecords);
document.querySelector('.skip').addEventListener('click',evt=>{evt.preventDefault();focusRecord();});
list.addEventListener('click',evt=>{
 const a=evt.target.closest('a');
 if(a?.getAttribute('href')===location.hash&&!evt.ctrlKey&&!evt.metaKey){evt.preventDefault();focusRecord();}
});
window.addEventListener('hashchange',()=>restoreRoute({focus:true}));
$('ticketCount').textContent=records.tickets.length;
$('objectCount').textContent=records.objects.length;

function addField(list,label,value){
 if(!value)return;
 const line=el('div');
 line.append(el('dt',label),el('dd',value));list.append(line);
}
function objectArt(r){
 const gallery=el('div',null,'artifact-grid');
 for(const style of deskStyles){
  const f=el('figure'),t=document.createElement('template');
  t.innerHTML=keepsakeIllustration(r.id,style);
  f.append(t.content,el('figcaption',deskStyleNames[style]));gallery.append(f);
 }
 return gallery;
}
function showObject(r){
 article.append(objectArt(r),el('p',r.story,'lead'));
 const facts=el('dl');
 for(const [label,key] of [['When earned','earned'],['Holding perk','perk'],['Sacrifice or return','use'],['Catch','catch'],
  ['Later callback','callback'],['When spent or returned','spent'],['Desk log','filed']])addField(facts,label,r[key]);
 article.append(facts);
}
function showSettings(r){
 const facts=el('dl');
 for(const [label,value] of r.rows)addField(facts,label,value);
 article.append(facts);
}
function rollTable(record,option,assist){
 const details=el('details');
 details.append(el('summary',assist?'Roll outcomes with Call Dev':'Roll outcomes'));
 details.addEventListener('toggle',()=>{
  if(!details.open||details.children.length>1)return;
  const rows=el('ul',null,'rolls');
  for(const group of outcomes(record,option.id,assist)){
   const li=el('li');
   li.append(el('b',group.faces.join(', ')+' · '+group.label+' '),document.createTextNode(group.summary));rows.append(li);
  }
  details.append(rows);
 });
 return details;
}
function showTicket(r){
 article.append(el('p',r.brief,'lead'));
 const connections=el('div',null,'case-links');
 for(const [label,id] of [['Previous case ticket',r.previous],['Next case ticket',r.next]]){
  const target=records.tickets.find(t=>t.id===id);
  if(target)connections.append(link(path('tickets',target.id),label+': '+target.title));
 }
 if(connections.children.length)article.append(connections);
 article.append(el('p','Outcome previews use current rules with no desk-item modifiers.','meta lead'));
 const options=el('ul',null,'options');
 r.options.forEach((option,i)=>{
  const li=el('li',null,'option');
  li.append(el('p',option.name+' · base bonus +'+option.bonus,'eyebrow'),el('h3',option.action),el('p',option.hint),
   rollTable(r,option,false),rollTable(r,option,true));
  if(r.group==='Non-IT'){
   const later=el('details');
   later.append(el('summary','Later callback text'),el('p','If it went well: '+r.card.choices[i][3]),el('p','Otherwise: '+r.card.choices[i][4]));
   li.append(later);
  }
  options.append(li);
 });
 article.append(options);
}
function drawRecord(){
 article.replaceChildren();
 const r=selected;
 if(collection==='objects'&&location.hash===path('objects','art-board')){
  const heading=title('recordTitle','Object art board');
  article.append(heading,el('p','All 41 objects. Select a name to open its reference entry.','lead'));
  article.setAttribute('aria-labelledby',heading.id);
  const board=el('ul',null,'art-board');
  for(const r of records.objects){
   const item=el('li');
   item.append(link(path('objects',r.id),r.title),objectArt(r));board.append(item);
  }
  article.append(board);return;
 }
 if(!r){
  const heading=title('recordTitle','Choose a '+({tickets:'ticket',objects:'desk object',options:'group of options'})[collection]);
  article.append(heading,el('p','Search or filter the list, then select a record. You can bookmark the URL for any record.','lead'));
  article.setAttribute('aria-labelledby',heading.id);return;
 }
 const head=el('header'),heading=title('recordTitle',r.title);
 const lines=[r.group,r.card?.part?'Chapter '+r.card.part+' of '+r.card.parts:null,r.card?.desk].filter(Boolean);
 head.append(el('p',lines.join(' · '),'eyebrow'),heading);
 if(r.card)head.append(el('p',r.card.lead+' · Target '+r.card.difficulty+' · ID '+r.card.id,'meta'));
 else head.append(el('p','ID '+r.id,'meta'));
 article.append(head);article.setAttribute('aria-labelledby',heading.id);
 if(collection==='tickets')showTicket(r);
 else if(collection==='objects')showObject(r);
 else showSettings(r);
}
restoreRoute();
