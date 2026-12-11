import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const build=JSON.parse(await readFile(new URL('../.next/static-site.json',import.meta.url),'utf8'));
const base=process.env.TEST_BASE_URL||('http://localhost:3000'+build.basePath);
const arts=JSON.parse(await readFile(new URL('../lib/artworks.json',import.meta.url),'utf8'));
const routes=['/','/works','/works?series=flowers','/thoughts','/studio',...arts.map(a=>'/works/'+a.slug)];
for(const path of routes){const res=await fetch(base+path);assert.equal(res.status,200,path);assert.ok((await res.text()).includes('Андрей'),path)}
assert.equal((await fetch(base+'/works/does-not-exist')).status,404);
let count=0;
for(const a of arts)for(const img of a.images){assert.equal((await fetch(base+img,{method:'HEAD'})).status,200,img);count++}
assert.equal((await fetch(base+'/api/inquiry',{method:'POST'})).status,404,'static host has no API');
const html=await (await fetch(base+'/works')).text(); assert.ok(!html.includes('/_next/image?'),'catalog serves prepared images directly');
console.log(`Passed: ${routes.length} pages, 404, ${count} artwork photos, direct image delivery, no server API.`);
