import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
const assets={};for(const [url,filename,mime] of [['/','index.html','text/html;charset=utf-8'],['/style.css','style.css','text/css;charset=utf-8'],['/app.js','app.js','application/javascript;charset=utf-8']])assets[url]=[mime,await readFile('src/'+filename,'utf8')];
await mkdir('dist/server',{recursive:true});
await mkdir('dist/public',{recursive:true});
await Promise.all(['index.html','style.css','app.js'].map(f=>copyFile('src/'+f,'dist/public/'+f)));
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+await readFile('src/engine.js','utf8')+'\n'+await readFile('src/server.js','utf8'));
// Site-specific hosting identity intentionally omitted from the portable export.
console.log('Build complete');
