import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
const args=process.argv.slice(2);const portIndex=args.indexOf('--port');const port=Number(process.env.PORT||(portIndex>=0?args[portIndex+1]:3000));
const {basePath}=JSON.parse(await readFile('.next/static-site.json','utf8'));
const root=path.resolve('out');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.txt':'text/plain; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');let pathname=decodeURIComponent(url.pathname);
  if(basePath && pathname===basePath){res.writeHead(308,{Location:basePath+'/'});res.end();return}
  if(basePath&&!pathname.startsWith(basePath+'/'))throw new Error('Not found');
  pathname=pathname.slice(basePath.length);
  let file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep)&&file!==root)throw new Error('Invalid path');
  if((await stat(file)).isDirectory())file=path.join(file,'index.html');
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});res.end(req.method==='HEAD'?'':await readFile(path.join(root,'404.html')))}
}).listen(port,'0.0.0.0',()=>console.log(`Static PWA: http://localhost:${port}${basePath}/`));
