import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const template=await readFile('pwa/service-worker.js','utf8');
const origin='https://mohoinad.github.io';const basePath='/fathers_site';const cacheName=`matorin:${basePath}:test`;
function runtime(){
 const handlers={};const storage=new Map();let online=true,requests=0,skip=0,claimed=0;
 const key=r=>new URL(typeof r==='string'?r:r.url,origin).href;
 const caches={async open(name){if(!storage.has(name))storage.set(name,new Map());const entries=storage.get(name);return {async match(req){return entries.get(key(req))?.clone()},async put(req,res){entries.set(key(req),res.clone())},async keys(){return [...entries.keys()].map(url=>({url}))},async delete(req){return entries.delete(key(req))},async addAll(paths){for(const p of paths)entries.set(key(p),new Response('CORE '+p))}}},async keys(){return [...storage.keys()]},async delete(name){return storage.delete(name)}};
 const self={location:{origin},clients:{async claim(){claimed++}},skipWaiting(){skip++},addEventListener(type,fn){handlers[type]=fn}};
 vm.runInNewContext(template.replace('= BUILD_CONFIG;',`= ${JSON.stringify({cacheName,basePath,precache:[basePath+'/',basePath+'/works/',basePath+'/works/index.txt',basePath+'/offline.html',basePath+'/fonts/fonts.css']})};`),{self,caches,URL,Response,AbortController,setTimeout,clearTimeout,fetch:async req=>{requests++;if(!online)throw new Error('offline');return new Response('NETWORK '+key(req))}});
 return {handlers,caches,storage,setOnline(v){online=v},get requests(){return requests},get skip(){return skip},get claimed(){return claimed},async install(){let p;handlers.install({waitUntil(value){p=value}});await p},async get(path,{mode='cors',method='GET',rsc=false}={}){let response;handlers.fetch({request:{url:new URL(path,origin).href,method,mode,headers:new Headers(rsc?{RSC:'1'}:{})},respondWith(p){response=p}});return response?await response:undefined}};
}
test('install caches shell without forcing an update',async()=>{const r=runtime();await r.install();assert.equal(r.skip,0);assert.ok(await (await r.caches.open(cacheName)).match(basePath+'/works/'))});
test('offline navigation uses core HTML, including query strings',async()=>{const r=runtime();await r.install();r.setOnline(false);const res=await r.get(basePath+'/works/?series=flowers',{mode:'navigate'});assert.equal(res.status,200);assert.equal(await res.text(),'CORE '+basePath+'/works/')});
test('unknown offline page shows offline document',async()=>{const r=runtime();await r.install();r.setOnline(false);assert.equal(await (await r.get(basePath+'/unknown/',{mode:'navigate'})).text(),'CORE '+basePath+'/offline.html')});
test('viewed artwork stays available offline',async()=>{const r=runtime();await r.install();const src=basePath+'/art/awakening-0.webp';const online=await (await r.get(src)).text();r.setOnline(false);assert.equal(await (await r.get(src)).text(),online);assert.equal(r.requests,1)});
test('RSC cache never receives an HTML offline fallback',async()=>{const r=runtime();await r.install();r.setOnline(false);assert.equal((await r.get(basePath+'/works/?_rsc=abc',{rsc:true})).status,503)});
test('static RSC payload is available offline despite a request hash',async()=>{const r=runtime();await r.install();r.setOnline(false);assert.equal(await (await r.get(basePath+'/works/index.txt?_rsc=abc',{rsc:true})).text(),'CORE '+basePath+'/works/index.txt')});
test('non-GET, cross-origin and other applications are ignored',async()=>{const r=runtime();assert.equal(await r.get(basePath+'/form',{method:'POST'}),undefined);assert.equal(await r.get('https://other.test/photo.webp'),undefined);assert.equal(await r.get('/another-app/'),undefined)});
test('activation removes only this application old versions',async()=>{const r=runtime();await r.install();r.storage.set(`matorin:${basePath}:old`,new Map());r.storage.set('other-site',new Map());let p;r.handlers.activate({waitUntil(value){p=value}});await p;assert.ok(!r.storage.has(`matorin:${basePath}:old`));assert.ok(r.storage.has('other-site'));assert.equal(r.claimed,1)});
test('skipWaiting is requested explicitly by update button',()=>{const r=runtime();r.handlers.message({data:{type:'SKIP_WAITING'}});assert.equal(r.skip,1)});
