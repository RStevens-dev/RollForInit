import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeChallenge,decodeChallenge,seedFrom,dailySeed,fridaySeed,compareRuns,rankRuns} from '../dist/challenge.mjs';
const seed='15AB4E0000FF';
const route={mode:'custom',seed,title:'Réception 🧾',intro:'Same dice; different plan.',tickets:['d1-1','d3-4','server-room']};
const move={id:'careful',assist:false};
test('challenge fragment is bounded, round trips Unicode, and keeps optional fields absent',()=>{
 const c={...route,name:'Tori',scene:1,vote:'bold',moves:[move,{id:'handoff',assist:true}],rivals:[{name:'Sam',moves:[move]}]};
 const url=encodeChallenge(c);
 assert.match(url,/^#c=[a-zA-Z0-9_-]+$/);
 assert.deepEqual(decodeChallenge(url),c);
 for(const mode of ['trial','daily','friday','full']){
  const example={seed,mode};
  assert.deepEqual(decodeChallenge(encodeChallenge(example)),example);
 }
 const pack={mode:'pack',pack:'convention',seed};
 assert.deepEqual(decodeChallenge(encodeChallenge(pack)),pack);
});
test('malformed or unbounded links are rejected before rendering or replay',()=>{
 for(const c of [
  {...route,seed:'x'}, {...route,mode:'other'}, {...route,tickets:[...route.tickets,'d1-1']},
  {...route,tickets:['<script>']}, {mode:'pack',seed}, {...route,pack:'work'}, {...route,title:'a\0b'},
  {...route,intro:'🧾'.repeat(101)}, {...route,vote:'bold'}, {...route,scene:10},
  {...route,moves:Array(11).fill(move)},{...route,moves:Array(3).fill({id:'bold',assist:true})},
  {...route,rivals:Array(7).fill({name:'Anonymous',moves:[move]})},
 ])assert.throws(()=>encodeChallenge(c));
 const wire=Buffer.from(JSON.stringify([2,seed,0])).toString('base64url');
 for(const bad of ['#c='+wire,'#c=','c=aaaa','#c=a%0A','#c='+'a'.repeat(3700),'#hello',null])assert.equal(decodeChallenge(bad),null);
});
test('daily and Friday codes stay deterministic at UTC boundaries',()=>{
 assert.match(seedFrom('hello'),/^[0-9A-F]{12}$/);
 assert.notEqual(seedFrom('hello'),seedFrom('helló'));
 assert.equal(dailySeed('2026-12-10T12:00:00Z'),dailySeed('2026-12-10T23:59:59Z'));
 assert.notEqual(dailySeed('2026-12-10T23:59:59Z'),dailySeed('2026-12-11T00:00:00Z'));
 assert.equal(fridaySeed('2026-12-11T00:00:00Z'),fridaySeed('2026-12-17T23:59:59Z'));
 assert.notEqual(fridaySeed('2026-12-10T23:59:59Z'),fridaySeed('2026-12-11T00:00:00Z'));
 assert.notEqual(fridaySeed('2026-12-11'),dailySeed('2026-12-11'));
});
test('head to head finds opposite decisions and offers multiple local ranks',()=>{
 const ours={points:8,trust:3,heat:5,entries:[{id:'d1-1',closed:true,points:4,approach:'bold'},{id:'d1-2',closed:false,points:2,approach:'handoff',label:'CLEAN HANDOFF'}]};
 const theirs={points:4,trust:6,heat:1,entries:[{id:'d1-1',closed:false,points:0,approach:'careful'},{id:'d1-2',closed:true,points:3,approach:'careful'}]};
 const diff=compareRuns(ours,theirs);
 assert.deepEqual([diff.points,diff.trust,diff.heat,diff.fixes,diff.difference.scene],[4,-3,4,0,0]);
 const rows=[{name:'Ours',run:ours},{name:'Theirs',run:theirs}];
 for(const [metric,winner] of [['heat','Theirs'],['points','Ours'],['trust','Theirs'],['handoffs','Ours']]){
  assert.equal(rankRuns(rows,metric)[0].name,winner);
 }
});
