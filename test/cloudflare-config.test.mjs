import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import test from 'node:test';

test('Cloudflare serves only the static game, including directory-based share routes',()=>{
 const base=new URL('../',import.meta.url);
 const config=JSON.parse(readFileSync(new URL('wrangler.json',base),'utf8'));
 assert.deepEqual(Object.keys(config).sort(),['assets','compatibility_date','name']);
 assert.match(config.name,/^[a-z0-9][a-z0-9-]+$/);
 assert.deepEqual(config.assets,{directory:'./dist',html_handling:'auto-trailing-slash'});
 for(const route of ['index.html','trial/index.html','challenge/index.html']){
  const page=new URL('dist/'+route,base);
  const source=readFileSync(page,'utf8');
  assert.match(source,/<title>No Experience Preferred/);
  const js=source.match(/<script type="module" src="([^"?]+)\?/);
  assert.ok(js,route+' must load the game');
  assert.ok(readFileSync(new URL(js[1],page)).length);
 }
 for(const file of readdirSync(new URL('dist/',base),{recursive:true})){
  assert.doesNotMatch(file,/(?:^|\/)(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?|editor(?:\.html)?)(?:$|\/)/i);
 }
});
