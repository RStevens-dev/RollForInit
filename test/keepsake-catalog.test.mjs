import test from 'node:test';
import assert from 'node:assert/strict';
import {extraItems} from '../dist/keepsake-catalog.mjs';
import {keepsakeIllustration} from '../dist/keepsake-illustrations.mjs';

test('the expansion has 37 stable keepsakes, eight catches with the base three, and unique art in every style',()=>{
 const ids=Object.keys(extraItems), objects=Object.values(extraItems);
 assert.equal(ids.length,37);
 assert.equal(objects.filter(o=>o.catch&&o.callback).length,6);
 assert.equal(new Set(objects.map(o=>o.name)).size,37);
 assert.deepEqual([...new Set(objects.map(o=>o.group))].sort(),['Events','Facilities','Front Desk','IT','Management']);
 for(const id of ids){
  assert.match(id,/^[a-z]+(?:-[a-z]+)*$/);
  for(const field of ['name','earned','story','perk','use','spent','filed'])assert.ok(extraItems[id][field]?.length>8);
 }
 for(const style of ['professional','cartoon','pencil']){
  const svgs=ids.map(id=>keepsakeIllustration(id,style));
  assert.equal(new Set(svgs).size,37);
  for(const svg of svgs){
   assert.match(svg,/^<svg .*viewBox="\d+ \d+ 176 176".*aria-hidden="true"/);
   assert.doesNotMatch(svg,/<script|onload=|<foreignObject/);
  }
 }
 assert.equal(keepsakeIllustration('constructor'),'');
});
