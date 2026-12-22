const {readFileSync:read,writeFileSync:write,mkdirSync}=require('node:fs');
const vm=require('node:vm');
const hash=require('node:crypto').createHash('sha256');
const src=file=>read('src/'+file,'utf8').replace(/\r\n/g,'\n');
const games=vm.runInNewContext(src('common.js').split('const levels')[0]+'\ngames');
const logic=src('logic.js'),common=src('common.js')+src('art.js'),play=src('play.js');
const chunks=src('games.js').split(/\/\/ game \d+\n/).slice(1);
const files=['manifest.json','icon192.png','icon512.png','icon.svg'];
function page(title,script,dir=''){
 const path=dir+'index.html';
 const up=dir?'../':'./';
 const data=`<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#181433">
<title>${title}</title>
<link rel="icon" href="${up}icon.svg">
<link rel="manifest" href="${up}manifest.json">
<style>${src('style.css')}</style></head>
<body class="${dir?'play':'home'}"><main></main>
<script>"use strict";
${script}
</script></body></html>`;
 new vm.Script(script);
 if(dir)mkdirSync(dir,{recursive:true});
 write(path,data);files.push(path);
}
page('MiniGames · Memory arcade',logic+common+src('hub.js'));
games.forEach(([slug,name],i)=>page(name+' · MiniGames','const GAME='+i+';\n'+logic+common+(i===2?src('fruit.js'):'')+play+chunks[i],slug+'/'));
for(const f of files)hash.update(read(f));
hash.update(src('worker.js'));
const version=hash.digest('hex').slice(0,12);
write('sw.js',src('worker.js').replace('__VERSION__',version).replace('__FILES__',JSON.stringify(files)));
console.log('Built '+files.length+' offline files · '+version);
