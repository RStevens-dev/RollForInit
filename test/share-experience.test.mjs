import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {copyShareText,nativeShare,nativeShareAvailable} from '../dist/share-media.mjs';
import {encodeChallenge,decodeChallenge} from '../dist/challenge.mjs';
const base={mode:'full',seed:'B40F1C5EC546',rules:2};
test('copy writes the URL directly without attempting native share',async()=>{
 let called='';
 const api={clipboard:{async writeText(text){called=text;}},share:()=>assert.fail('copy is not share')};
 assert.equal(await copyShareText('https://example.com/challenge/#c=demo',api),true);
 assert.equal(called,'https://example.com/challenge/#c=demo');
 assert.equal(await copyShareText('anything',{}),false);
 assert.equal(await copyShareText('anything',{clipboard:{writeText:()=>Promise.reject(new Error('blocked'))}}),false);
});
test('native share availability and cancel are distinct from clipboard failure',async()=>{
 const data={title:'Game',url:'https://example.com'};
 assert.equal(nativeShareAvailable(data,{}),false);
 assert.equal(nativeShareAvailable(data,{share(){},canShare(){throw Error();}}),false);
 assert.equal(await nativeShare(data,{share(){throw Object.assign(Error(),{name:'AbortError'});}}),'cancelled');
 assert.equal(await nativeShare(data,{share(){throw Error();}}),'unavailable');
 assert.equal(await nativeShare(data,{share(){}}),'shared');
});
test('public review metadata round-trips without enabling desk ownership or rewriting legacy links',()=>{
 const moves=Array.from({length:10},()=>({id:'careful',assist:false}));
 const review=['PASS',7,10,10];
 const input={...base,moves,review,keepsakes:true,queueOwned:true};
 const decoded=decodeChallenge(encodeChallenge(input));
 assert.deepEqual(decoded.review,review);
 assert.equal(decoded.keepsakes,undefined);
 assert.equal(decoded.queueOwned,undefined);
 assert.equal(decodeChallenge(encodeChallenge({...base,moves})).review,undefined);
 for(const bad of [['PASS',11,10,10],['PASS',0,2,10],['SHADOW',5,3,3],['INVENTED',7,10,10]]){
  assert.throws(()=>encodeChallenge({...base,moves,review:bad}));
 }
});
test('share panels preview the exported image and only reveal manual copying when requested or needed',()=>{
 const src=readFileSync(new URL('../dist/viral-ui.mjs',import.meta.url),'utf8');
 assert.match(src,/id="sharePreviewImage"/);
 assert.match(src,/id="shareCopyLink">Copy link/);
 assert.match(src,/face:kind==='ticket'\?e.face:null/);
 assert.match(src,/<details class="share-disclosure" id="shareMore">/);
 assert.match(src,/await copyShareText\(field.value\)/);
 assert.match(src,/kind==='ticket'\?\{scene:at\}/);
});
