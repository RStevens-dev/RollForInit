import test from 'node:test';
import assert from 'node:assert/strict';
import {bank,route,createShift,currentTicket,resolve,restore,review,seededFace,validSeed} from '../dist/engine.mjs';
const code=i=>i.toString(16).padStart(12,'0');
test('100 written incidents can all appear in deterministic ten-ticket routes',()=>{
 assert.equal(bank.length,100);
 assert.equal(new Set(bank.map(t=>t.title)).size,100);
 assert.equal(new Set(bank.map(t=>t.id)).size,100);
 assert.ok(bank.every(t=>t.brief&&t.safe&&t.bold&&t.lead));
 const encountered=new Set();
 for(let i=0;i<200;i++){
  const seed=code(i),deck=route(seed);
  assert.equal(deck.length,10);assert.equal(new Set(deck).size,10);
  assert.deepEqual(deck,route(seed.toUpperCase()));
  deck.forEach(id=>encountered.add(id));
 }
 assert.equal(encountered.size,100);
 assert.notDeepEqual(route(code(0)),route(code(1)));
});
test('all probation grades reachable; choices affect outcomes but not assigned dice or route',()=>{
 const grades=new Set();
 for(let i=0;i<100;i++){
  for(const strategy of ['careful','bold','handoff']){
   let r=createShift(code(i));const moves=[];
   for(let j=0;j<10;j++){
    assert.equal(currentTicket(r).id,r.deck[j]);
    const assist=j===4||j===7;
    r=resolve(r,strategy,assist);moves.push({id:strategy,assist});
    assert.equal(r.entries.at(-1).face,seededFace(r.seed,j));
   }
   assert.deepEqual(r,restore({seed:r.seed,moves}));
   assert.equal(r.help,0);
   assert.throws(()=>resolve(r,strategy));
   grades.add(review(r).grade);
  }
 }
 assert.deepEqual([...grades].sort(),['EXTEND','PASS','SHADOW']);
});
test('rules enforce natural rolls and limited assistance',()=>{
 assert.equal(validSeed('potato'),false);
 assert.throws(()=>createShift(''));
 assert.throws(()=>review(createShift(code(0))));
 const ones=Array.from({length:200},(_,i)=>code(i)).find(s=>seededFace(s,0)===1);
 assert.equal(resolve(createShift(ones),'careful',true).entries[0].closed,false);
 const twenties=Array.from({length:200},(_,i)=>code(i)).find(s=>seededFace(s,0)===20);
 assert.equal(resolve(createShift(twenties),'bold').entries[0].closed,true);
 let r=createShift(code(0));
 r=resolve(resolve(r,'careful',true),'bold',true);
 assert.throws(()=>resolve(r,'handoff',true));
});

test('all five preset dice have distinct skins; d20 notation fixes the exact face', async()=>{
 const {themes,getTheme,colorSet}=await import('../dist/themes.mjs');
 const {notation}=await import('../dist/dice.mjs');
 assert.equal(themes.length,5);
 assert.equal(new Set(themes.map(t=>colorSet(t).background)).size,5);
 assert.equal(getTheme('missing').id,'night');
 for(let face=1;face<=20;face++)assert.equal(notation(face),'1d20@'+face);
 for(const n of [0,21,1.5,NaN])assert.throws(()=>notation(n));
});

test('touch never selects WebGL; reduced motion never animates', async()=>{
 const {rendererMode}=await import('../dist/dice.mjs');
 assert.equal(rendererMode({touch:true}),'portable');
 assert.equal(rendererMode({lightweight:true}),'portable');
 assert.equal(rendererMode({touch:true,reduced:true}),'static');
 assert.equal(rendererMode({}),'physics');
});
test('lightweight renderer can face the camera with any of the 20 numbered faces', async()=>{
 const {faces,landingFrame}=await import('../dist/portable-d20.mjs');
 assert.equal(faces.length,20);
 for(let face=1;face<=20;face++){
  const frame=landingFrame(face), [x,y,z]=frame(faces[face-1].normal);
  assert.ok(Math.abs(x)<1e-8&&Math.abs(y)<1e-8&&Math.abs(z-1)<1e-8);
 }
});


test('the settled d20 uses upright triangles and standard opposite numbering', async()=>{
 const {faces,settledDie}=await import('../dist/portable-d20.mjs');
 for(let i=0;i<20;i++){
  const normal=faces[i].normal;
  assert.ok(normal.every((v,j)=>Math.abs(v+faces[19-i].normal[j])<1e-8));
  const projected=settledDie(i+1,50,50,22);
  const top=projected.at(-1);
  assert.equal(top.number,i+1);
  assert.ok(top.screen[2][1]<top.screen[0][1]);
  assert.ok(projected.every(f=>f.screen.length===3 && f.screen.flat().every(Number.isFinite)));
 }
});
