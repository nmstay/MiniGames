let filter='All',promptInstall;
const categories=['All','Spatial','Sequence','Matching','Focus'];
const root=$('main');
root.innerHTML=header()+`<section class="hero">
 <div class="drawing"><i></i><i></i>${[mix[1],mix[2],mix[0]].map(art).join('')}<b>✦</b><b>✦</b></div>
 <div class="eyebrow">${icon('star')} DAILY CHALLENGE</div>
 <h1>Daily mix</h1><p id="progress"></p>
 <a class="primary" id="daily"></a></section>
 <div class="section"><h2>Game library</h2><button id="install">${icon('download')} Install</button></div>
 <nav>${categories.map(c=>`<button>${c}</button>`).join('')}</nav>
 <section class="library"></section>
 <footer><span id="offline">${location.protocol==='file:'?'Local copy':'Checking offline access…'}</span> · Scores stay on this device</footer>
 <dialog><h2>Play on Android</h2><p>Open this hub in Chrome. Tap ⋮, then choose “Add to Home screen” or “Install app”.</p><p>Stay online until you see “Ready offline” at the bottom of the library. Then you can open all ten games without a connection.</p><button class="primary">Got it</button></dialog>`;
preferences();
function refresh(){
 const left=mix.filter(i=>!storage.get('daily_'+today+'_'+i,false));
 $('#progress').textContent=left.length?`${3-left.length} of 3 games complete`:'3 of 3 complete · Nice work!';
 $('#daily').href=href(left[0]??mix[0],true);
 $('#daily').innerHTML=(left.length===3?'Start mix':left.length?'Continue':'Replay')+icon('arrow');
 $$('nav button').forEach(el=>el.setAttribute('aria-pressed',el.textContent===filter));
 $('.library').innerHTML=games.map(([slug,name,cat,rule],i)=>{
   if(filter!=='All'&&filter!==cat) return '';
   const scores=levels.flatMap((level,d)=>[false,true].map(v=>({...record(i,d,v),level,v})));
   const best=scores.sort((a,b)=>(b.score||0)-(a.score||0))[0];
   return `<a class="card" href="${href(i)}">${art(i)}<div><small>${cat}</small><h3>${name}</h3><p>${rule}</p>
   <div class="best">${best.score?icon('star')+' Best '+best.score+' · '+best.level+(best.v?' +':''):'Play now '+icon('arrow')}</div></div></a>`;
 }).join('');
}
$$('nav button').forEach(btn=>btn.onclick=()=>{filter=btn.textContent;refresh()});
addEventListener('pageshow',()=>{if(dateKey()!==today)location.reload();else refresh()});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e});
$('#install').onclick=async()=>{if(promptInstall){await promptInstall.prompt();promptInstall=null}else $('dialog').showModal()};
$('dialog button').onclick=()=>$('dialog').close();
refresh();
