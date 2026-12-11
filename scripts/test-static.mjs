import {readFile,readdir,stat} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const base=process.env.NEXT_PUBLIC_BASE_PATH||'';
const root=`${base}/`;
async function files(dir){return (await Promise.all((await readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?files(path.join(dir,e.name)):path.join(dir,e.name)))).flat()}
const manifest=JSON.parse(await readFile('out/manifest.webmanifest','utf8'));
assert.equal(manifest.scope,root);assert.equal(manifest.start_url,root);assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons){assert.ok(icon.src.startsWith(root));assert.ok((await stat('out'+icon.src.slice(base.length))).size>0)}
const arts=JSON.parse(await readFile('lib/artworks.json','utf8'));
for(const page of ['index.html','works/index.html','thoughts/index.html','studio/index.html',...arts.map(a=>`works/${a.slug}/index.html`)]){
 const html=await readFile('out/'+page,'utf8');assert.ok(html.includes('Андрей'),page);assert.ok(!html.includes('/api/inquiry'),page);
 for(const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
  const url=match[1].replaceAll('&amp;','&');if(!url.startsWith('/'))continue;
  assert.ok(url.startsWith(root)||url===base,`Incorrect base path: ${page}: ${url}`);
  const pathname=new URL(url,'https://example.test').pathname.slice(base.length);
  const target=pathname.endsWith('/')?pathname+'index.html':pathname;
  assert.ok((await stat('out'+target)).isFile(),`Missing ${url} from ${page}`);
 }
}
for(const a of arts)for(const img of a.images)assert.ok((await stat('out'+img)).size>0,img);
const sw=await readFile('out/sw.js','utf8');assert.ok(!sw.includes('= BUILD_CONFIG;'));assert.ok(sw.includes('skipWaiting'));assert.ok(sw.includes('addAll'));
assert.ok((await stat('out/offline.html')).size>0);await stat('out/.nojekyll');
const htmlFiles=(await files('out')).filter(p=>p.endsWith('.html')).length;
console.log(`Static export passed: ${htmlFiles} HTML files, ${arts.length} works, scoped assets and links, PWA manifest/icons/worker, no API dependency. Base path: ${root}`);
