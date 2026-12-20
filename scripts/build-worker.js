import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const worker = readFileSync('src/sw.js','utf8');
const files = readdirSync('dist',{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile() && f.name!=='sw.js')
  .map(f=>f.parentPath.replaceAll('\\','/').slice(4)+'/'+f.name).sort();
const hash = createHash('sha256').update(worker);
for (const path of files) hash.update(path).update(readFileSync('dist'+path));
writeFileSync('dist/sw.js', 'const version="streamlist-'+hash.digest('hex').slice(0,16)+'";\nconst files='+JSON.stringify(files)+';\n'+worker);
