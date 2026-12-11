import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');

test('direct links keep the same accessible shell and allow user zoom',()=>{
 for(const path of ['index.html','trial/index.html','challenge/index.html']){
  const html=read(path);
  assert.match(html,/<html lang="en">/);
  assert.doesNotMatch(html,/user-scalable\s*=\s*no|maximum-scale\s*=\s*1\b/);
  assert.match(html,/<a href="#play" class="skip">Skip to game<\/a>/);
  for(const id of ['play','title','shiftPageTitle','run','sidebar','modalTitle','editTestFace','returnToTicket','testPanel','announcement']){
   assert.equal(html.match(new RegExp('id="'+id+'"','g'))?.length,1,path+': '+id);
  }
  assert.match(html,/<dialog id="modal" aria-labelledby="modalTitle">/);
  assert.match(html,/<dialog id="testPanel" hidden aria-labelledby="testTitle">/);
  assert.doesNotMatch(html,/id="testToggle"/);
 }
});

test('playing a ticket provides one labeled response group and a written result',()=>{
 const js=read('game.mjs');
 assert.match(js,/id="responseTitle"[\s\S]+role="group" aria-labelledby="responseTitle"/);
 assert.match(js,/aria-describedby="rollDisposition[\s\S]+id="rollDisposition"/);
 assert.match(js,/if\(!focusHeading\(\)\)\$\('announcement'\)\.textContent/);
 assert.match(js,/class="selected-response" aria-hidden="true">Selected/);
});

test('shared receipts have an HTML alternative and form errors name the input',()=>{
 const js=read('viral-ui.mjs');
 assert.match(js,/Read the '\+\(kind==='invite'\?'challenge card':'receipt'\)\+' as text/);
 assert.match(js,/D20 roll: '\+esc\(card.face\)/);
 assert.match(js,/<label for="manualShare">Link to copy<\/label>/);
 assert.match(js,/setAttribute\('aria-invalid','true'\);field.setAttribute\('aria-describedby','shareStatus'\)/);
});
