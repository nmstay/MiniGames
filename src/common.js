const games=[
 ['grid-pulse','Grid Pulse','Spatial','Tap the squares that flashed.','#b9a3ff','▦','4×4','5×5','6×6'],
 ['dual-signal-sequence','Dual-Signal Sequence','Sequence','Play back a pattern of beats.','#ff9f77','♫','4 pads','6 pads','9 pads'],
 ['geo-flip-pairs','Pair Match','Matching','Find each fruit’s twin.','#6de5fc','▣','6 pairs','8 pairs','12 pairs'],
 ['pathfinder-recall','Pathfinder Recall','Spatial','Retrace a disappearing trail.','#d4f779','⌁','4 steps','6 steps','9 steps'],
 ['spot-the-shift','Spot the Shift','Focus','Spot the symbols that changed.','#ff99c7','◈','1 change','2 changes','3 changes'],
 ['orbit-tracker','Orbit Tracker','Focus','Track the marked discs.','#80e4c1','◉','1 of 4','2 of 6','3 of 8'],
 ['echo-match','Echo Match','Sequence','Compare symbols across turns.','#ffce69','≋','1 back','2 back','3 back'],
 ['brick-fit','Brick Fit Blueprint','Spatial','Rebuild a hidden silhouette.','#93bbff','▟','2 blocks','3 blocks','4 blocks'],
 ['circuit-recall','Circuit Recall','Spatial','Reconnect the lit sockets.','#ff9f77','ϟ','1 target','2 targets','3 targets'],
 ['key-vault','Key Vault','Matching','Remember which keys fit.','#b9a3ff','⚿','2 locks','3 locks','4 locks']
];
const levels=['Easy','Medium','Hard'];
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const session=new Map();
const storage={
  get(k,f){if(session.has(k))return session.get(k);try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v));session.delete(k);return true}catch{session.set(k,v);return false}}
};
const dateKey=()=>{const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const today=dateKey();
const dailyRng=randomSource(today);
const mix=shuffle([[0,3,7,8],[1,6],[2,4,5,9]].map(a=>shuffle(a,dailyRng)[0]),dailyRng);
const href=(id,daily=false)=>`${games[id][0]}/index.html${daily?'?daily=1':''}`;
const key=(id,d,v)=>`minigames_v1_${id}_${d}_${+v}`;
function record(id,d,v){
  const r=storage.get(key(id,d,v),{});
  if(!id&&!r.score) r.score=storage.get('gridpulse_v1_best_'+levels[d].toLowerCase()+'_'+(v?'rot':'std'),0);
  return r;
}
const paths={
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 play:'M6 4l13 8-13 8z',pause:'M8 5v14m8-14v14',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 yes:'M4 12l5 5L20 6',no:'M5 5l14 14m0-14L5 19',
 help:'M9 9a3 3 0 1 1 5 2q-2 1-2 3M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'
};
function icon(name){return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`}
const symbols=[
 '<circle cx="20" cy="20" r="13"/>','<path d="M20 4L37 34H3Z"/>','<rect x="7" y="7" width="26" height="26" rx="4"/>',
 '<path d="M20 2L37 20 20 38 3 20Z"/>','<path d="M15 4h10v11h11v10H25v11H15V25H4V15h11Z"/>',
 '<path d="M20 2l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1Z"/>',
 '<path d="M3 10l17 10 17-10v11L20 32 3 21Z"/>','<path d="M20 3a17 17 0 1 0 17 17H20Z"/>',
 '<path d="M4 6h8v28H4zm12 0h8v28h-8zm12 0h8v28h-8z"/>'
];
const colors=['#bd9bff','#ff906d','#61e2ff','#c0f961','#ff8abc','#ffcf43','#55e9bd','#91b5ff','#ffcbb4'];
function glyph(i){return `<svg class="glyph" aria-hidden="true" viewBox="0 0 40 40" style="--ink:${colors[i]}">${symbols[i]}</svg>`}
const logo='<svg class="logo" viewBox="0 0 40 40" aria-hidden="true"><rect x="1" y="1" width="17" height="17" rx="5" fill="#ff729d"/><path fill="#ffcd4d" d="M21 18 30 1l9 17Z"/><rect x="1" y="22" width="17" height="17" rx="5" fill="#9975ff"/><circle cx="30" cy="30" r="9" fill="#30dab9"/></svg>';
let theme=storage.get('minigames_theme',storage.get('gridpulse_v1_theme','dark'));
let sound=storage.get('minigames_sound',storage.get('gridpulse_v1_sound',true)),audio;
function beep(i=1,duration=.12){
 if(!sound||!window.AudioContext) return;
 try{
  audio??=new AudioContext();
  if(audio.state==='suspended') audio.resume().catch(()=>{});
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.frequency.value=330*2**(i/9);g.gain.setValueAtTime(.065,t);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g).connect(audio.destination);o.start();o.stop(t+duration);
 }catch{}
}
function header(id){
 const home=id===undefined;
 return `<header>${home?logo:'<a class="tool" aria-label="Hub" href="../index.html">'+icon('back')+'</a>'}
 <strong>${home?'MiniGames':games[id][1]}</strong>
 <button class="tool" id="sound"></button><button class="tool" id="theme"></button></header>`;
}
function preferences(){
 function paint(){
  document.documentElement.dataset.theme=theme;
  $('#sound').innerHTML=icon(sound?'sound':'mute');$('#sound').ariaLabel=sound?'Mute':'Enable sound';
  $('#theme').innerHTML=icon(theme==='dark'?'sun':'moon');$('#theme').ariaLabel=theme==='dark'?'Light theme':'Dark theme';
 }
 $('#theme').onclick=()=>{theme=theme==='dark'?'light':'dark';storage.set('minigames_theme',theme);paint()};
 $('#sound').onclick=()=>{sound=!sound;storage.set('minigames_sound',sound);paint();beep()};
 addEventListener('pageshow',()=>{theme=storage.get('minigames_theme',theme);sound=storage.get('minigames_sound',sound);paint()});
 paint();
}
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.register((typeof GAME==='number'?'../':'./')+'sw.js',{updateViaCache:'none'})
 .then(()=>navigator.serviceWorker.ready).then(reg=>{
   const ch=new MessageChannel();
   ch.port1.onmessage=e=>{if($('#offline'))$('#offline').textContent=e.data?'Ready offline':'Connect to finish setup'};
   reg.active.postMessage('status',[ch.port2]);
 }).catch(()=>{if($('#offline'))$('#offline').textContent='Online play'});
}
