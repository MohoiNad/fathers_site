import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
if (basePath && !/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/.test(basePath)) throw new Error('Invalid NEXT_PUBLIC_BASE_PATH');
const root = `${basePath}/`;
const manifest = { id: root, name: 'Андрей Маторин — живопись', short_name: 'Маторин', description: 'Картины, мысли и мастерская Андрея Маторина', lang: 'ru', start_url: root, scope: root, display: 'standalone', background_color: '#fafaf9', theme_color: '#fafaf9', icons: [ {src:`${basePath}/icons/icon-192.png`,sizes:'192x192',type:'image/png',purpose:'any'}, {src:`${basePath}/icons/icon-512.png`,sizes:'512x512',type:'image/png',purpose:'any'}, {src:`${basePath}/icons/maskable-512.png`,sizes:'512x512',type:'image/png',purpose:'maskable'} ] };
await writeFile('out/manifest.webmanifest', JSON.stringify(manifest,null,2));
const offline = `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fafaf9"><title>Без соединения — Андрей Маторин</title><style>body{background:#fafaf9;color:#191918;font:18px/1.6 Georgia,serif;margin:12vh auto;padding:24px;max-width:620px}h1{font-size:44px;font-weight:400;line-height:1.1}a{color:inherit;text-underline-offset:5px}</style><main><p>Андрей Маторин</p><h1>Пока нет соединения.</h1><p>Ранее загруженные страницы и фотографии доступны без сети. Для новых изображений понадобится интернет.</p><a href="${root}">Вернуться на главную</a></main></html>`;
await writeFile('out/offline.html',offline);
await writeFile('out/.nojekyll','');
async function files(dir){const entries=await readdir(dir,{withFileTypes:true});return (await Promise.all(entries.map(e=>e.isDirectory()?files(path.join(dir,e.name)):path.join(dir,e.name)))).flat()}
const exported=await files('out');
// Art is cached on demand. Documents, RSC payloads, scripts and local fonts form the offline shell.
const core = exported.filter(p => !p.startsWith('out/art/') && !p.endsWith('.map') && !p.endsWith('404.html') && !p.includes('/404/') && !p.endsWith('sw.js'));
const hash=createHash('sha256');
for(const file of [...exported].filter(p=>!p.endsWith('sw.js')).sort()){hash.update(file);hash.update(await readFile(file))}
const cacheName=`matorin:${basePath || '/'}:${hash.digest('hex').slice(0,16)}`;
const precache=core.filter(p=>!p.endsWith('.nojekyll')).map(file=>{
 const relative=file.slice(4).split(path.sep).join('/');
 return `${basePath}/${relative.endsWith('index.html')?relative.slice(0,-10):relative}`;
});
const template=await readFile('pwa/service-worker.js','utf8');
await writeFile('out/sw.js', template.replace('= BUILD_CONFIG;', `= ${JSON.stringify({cacheName,basePath,precache})};`));
// Make the same version available to a local Next.js development server after a build.
for(const name of ['manifest.webmanifest','sw.js','offline.html']) await writeFile(`public/${name}`,await readFile(`out/${name}`));
await mkdir('.next',{recursive:true});
await writeFile('.next/static-site.json',JSON.stringify({basePath}));
console.log(`PWA: scope ${root}, ${precache.length} precached resources; photographs cached after viewing.`);
