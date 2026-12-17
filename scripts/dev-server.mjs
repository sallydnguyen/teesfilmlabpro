import { createServer } from 'node:http';
import { readFile } from 'node:fs';
import { extname, resolve, sep } from 'node:path';

const root=resolve(process.cwd(),'www');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.woff2':'font/woff2','.txt':'text/plain'};
createServer((request,response)=>{
  let pathName;
  try{pathName=decodeURIComponent(new URL(request.url,'http://localhost').pathname);}catch{response.writeHead(400);response.end();return;}
  const relative=pathName.split('/').filter(Boolean).join('/')||'index.html';
  const file=resolve(root,relative);
  if(file!==root&&!file.startsWith(root+sep)){response.writeHead(403);response.end();return;}
  readFile(file,(error,data)=>{if(error){response.writeHead(404);response.end('Not found');return;}response.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':'no-store'});response.end(data);});
}).listen(4173,'127.0.0.1',()=>console.log('Tee\'s Lab Pro test server: http://127.0.0.1:4173'));
