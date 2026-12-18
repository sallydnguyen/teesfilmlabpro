import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const out=path.join(root,'www');
if(path.resolve(out)!==path.join(root,'www'))throw new Error('Unsafe web output path');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
for(const file of ['index.html','styles.css','dial-controls.css','manifest.json','logo.jpg','version.json','sw.js']){
  const source=path.join(root,file);
  if(fs.existsSync(source))fs.copyFileSync(source,path.join(out,file));
}
const srcDir=path.join(root,'src');
if(fs.existsSync(srcDir))fs.cpSync(srcDir,path.join(out,'src'),{recursive:true});
const fontSrc=path.join(root,'assets','fonts');
if(fs.existsSync(fontSrc))fs.cpSync(fontSrc,path.join(out,'assets','fonts'),{recursive:true});
console.log('Built the Tee\'s Lab Pro web app into www/.');
