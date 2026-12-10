import test from 'node:test';
import assert from 'node:assert/strict';
import {initVirality} from '../dist/viral-ui.mjs';
import {encodeChallenge} from '../dist/challenge.mjs';
import {resolve} from '../dist/engine.mjs';
import {trialIds} from '../dist/trial-bank.mjs';
import {playable} from '../dist/viral-runs.mjs';

const seed='ABCDEF123456';
test('generic trial entrances are for new players; exact links remain replayable',t=>{
 let value=0;
 t.mock.method(globalThis.crypto,'getRandomValues',bytes=>{bytes.fill(0);bytes[5]=value;return bytes;});
 const previous=Object.fromEntries(['document','location','window'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
 t.after(()=>{for(const [key,descriptor] of Object.entries(previous))if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];});
 function visit(pathname,{prior=null,active=null,hash=''}={}){
  const elements=new Map(),starts=[],dialogs=[];
  globalThis.document={getElementById(id){if(!elements.has(id))elements.set(id,{});return elements.get(id);}};
  globalThis.window={addEventListener(){}};
  globalThis.location={pathname,hash};
  initVirality({show:(title,body)=>dialogs.push({title,body}),start:run=>starts.push(run),getRun:()=>active,getTrial:()=>prior,findSaved:()=>null});
  return {starts,dialogs,homeClick:()=>elements.get('trial').onclick(),accept:()=>elements.get('takeChallenge').onclick()};
 }
 for(value=0;value<trialIds.length;value++){
  const home=visit('/');home.homeClick();
  assert.deepEqual(home.starts[0].deck,[trialIds[value]]);
  const direct=visit('/trial/');assert.equal(direct.dialogs.length,1);direct.accept();
  assert.deepEqual(direct.starts[0].deck,[trialIds[value]]);
 }
 const run=playable({mode:'trial',seed,tickets:[trialIds[2]]});
 const pending=visit('/trial/',{prior:{run,phase:'ticket'},active:run});
 assert.deepEqual(pending.starts,[run]);assert.equal(pending.dialogs.length,0);
 const finished=resolve(run,'careful');
 const waiting=visit('/trial/',{prior:{run:finished,phase:'result'},active:finished});
 assert.deepEqual(waiting.starts,[finished]);
 const full=playable({seed});
 for(const returning of [{prior:{run:finished,phase:'ticket'},active:finished},{active:full}]){
  const home=visit('/',returning);home.homeClick();assert.equal(home.starts.length,0);
  const direct=visit('/trial/',returning);assert.equal(direct.starts.length,0);assert.equal(direct.dialogs.length,0);
  const exact=visit('/challenge/',{...returning,hash:encodeChallenge({mode:'trial',seed,tickets:[trialIds[3]]})});
  exact.accept();assert.deepEqual(exact.starts[0].deck,[trialIds[3]]);
 }
 const legacy=visit('/challenge/',{active:full,hash:encodeChallenge({mode:'trial',seed})});legacy.accept();
 assert.deepEqual(legacy.starts[0].deck,[trialIds[0]]);
});
