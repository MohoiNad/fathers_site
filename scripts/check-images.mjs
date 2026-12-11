import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import sharp from 'sharp';
const build=JSON.parse(await readFile(new URL('../.next/static-site.json',import.meta.url),'utf8'));
const base=process.env.TEST_BASE_URL||('http://localhost:3000'+build.basePath);
const arts=JSON.parse(await readFile('lib/artworks.json','utf8'));
let count=0;
await Promise.all(arts.map(async a=>{for(const src of a.images){
 const r=await fetch(base+src);assert.equal(r.status,200,src);
 assert.ok(r.headers.get('content-type')?.includes('image/webp'),src);
 const meta=await sharp(Buffer.from(await r.arrayBuffer())).metadata();
 assert.ok(meta.width>0&&meta.height>0,src);count++;
}}));
console.log(`Passed: ${count} artwork images load and decode as WebP.`);
