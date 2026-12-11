import sharp from 'sharp';
import {readdir,stat} from 'node:fs/promises';
import path from 'node:path';
const dir='public/art';
for(const name of await readdir(dir)){
 if(!/\.(jpg|png)$/i.test(name))continue;
 const dest=path.join(dir,name.replace(/\.(jpg|png)$/i,'.webp'));
 await sharp(path.join(dir,name)).rotate().resize({width:2000,height:2000,fit:'inside',withoutEnlargement:true}).webp({quality:86,effort:5}).toFile(dest);
 console.log(path.basename(dest),Math.round((await stat(dest)).size/1024)+' KB');
}
