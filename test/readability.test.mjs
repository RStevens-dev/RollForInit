import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const contrast=(a,b)=>{
 const luminance=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((v,c,i)=>v+c*[.2126,.7152,.0722][i],0);
 const [x,y]=[luminance(a),luminance(b)].sort((a,b)=>b-a);
 return (x+.05)/(y+.05);
};
test('all desk style text colors exceed 4.5:1 on their own screen',()=>{
 const css=readFileSync(new URL('../dist/desk.css',import.meta.url),'utf8');
 const r=Array.from(css.matchAll(/--desk-screen:(#[\da-f]{6});--desk-ink:(#[\da-f]{6});--desk-secondary:(#[\da-f]{6});/gi));
 assert.equal(r.length,3);
 for(const [,screen,ink,muted] of r){
  assert.ok(contrast(screen,ink)>=4.5);
  assert.ok(contrast(screen,muted)>=4.5);
 }
});
test('the protected light die digits have 4.5:1 contrast to their dark contour',()=>{
 for(const ink of ['#fff1d7','#fff6cf','#fff5dd','#fff0db','#f1f7ff','#fff4e2'])assert.ok(contrast('#151821',ink)>=4.5);
});

test('choice indicators contrast with the CRT in every desk style',()=>{
 const css=readFileSync(new URL('../dist/desk.css',import.meta.url),'utf8');
 const palettes=[...css.matchAll(/--desk-screen:(#[\da-f]{6});[^\n]*?--desk-line:(#[\da-f]{6});--desk-warm:(#[\da-f]{6})/gi)];
 assert.equal(palettes.length,3);
 for(const [,screen,line,selected] of palettes){
  assert.ok(contrast(screen,line)>=3);
  assert.ok(contrast(screen,selected)>=3);
 }
});
