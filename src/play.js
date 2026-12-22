const [slug,title,category,rule,accent]=games[GAME];
const isDaily=new URLSearchParams(location.search).has('daily')&&mix.includes(GAME);
const variantLabel=({0:'Rotate 90° clockwise',1:'Reverse order',3:'Reverse trail',5:'Slower motion'})[GAME];
const guides=[
 'Watch the bright squares. When they fade, tap those locations in any order. With rotation on, top left becomes top right.',
 'Watch the pads flash, then tap in order. Two flashes of one pad count as two taps. Reverse starts with the last beat.',
 'Turn over two cards. Matching symbols stay visible. A perfect board has no mismatches. Try to use fewer flips next time.',
 'Follow the numbered dots. When they fade, tap or drag along the same route. In reverse, start at the last dot.',
 'Study the symbols. After the blank screen, tap all symbols that are different. Positions stay fixed.',
 'Memorize the starred discs. Keep watching them as they move without stars. Tap them once they stop.',
 'Compare each symbol with the one the chosen number of turns earlier. For 2 back, a circle, triangle, then circle is a match.',
 'Remember the lit cells. Select a block and tap where its top-left square belongs, or drag it onto the grid. Fill the original outline exactly. Undo lets you move the last block.',
 'Remember the starred sockets on the right. Turn the wire tiles to connect only those sockets to the left rail. A horizontal wire carries power across a row. Tap Check when ready.',
 'Learn each lock and its key. After any sorting task, choose the matching key for each lock. The keys change positions.'
];
const root=$('main');
root.innerHTML=header(GAME)+'<div id="screen"></div>';
root.style.setProperty('--game',accent);preferences();
const screenEl=$('#screen');
let d=Number(storage.get('mode_'+GAME,0)),variant=false,practice=false,seed,round,roundSeed,rng,score,lives,stars,streak,longest,hits,attempts,errors,extra,bonus,seconds,flips,missed,mode;
if(![0,1,2].includes(d))d=0;
const rounds=GAME===2||GAME===6?1:5;
let paused=false,action=null,frame=null,last=0,total=0,elapsed=0,inputLock=false;
function cancel(){action=null;frame=null;inputLock=false;elapsed=total=0}
function wait(ms,callback,animate){
 total=ms;elapsed=0;action=callback;frame=animate;last=performance.now();
}
function loop(now){
 const dt=Math.max(0,Math.min(now-last,80));
 last=now;
 if(mode==='playing'&&!paused){
   if(!inputLock)seconds+=dt/1000;
   if(action){
     elapsed+=dt;
     if(frame)frame(dt,elapsed);
     $('#bar').style.width=Math.max(0,100-100*elapsed/total)+'%';
     if(elapsed>=total){
       const cb=action;action=frame=null;$('#bar').style.width='0%';cb();
     }
   }
 }
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
function menu(){
 mode='menu';paused=false;cancel();
 const best=record(GAME,d,variant);
 screenEl.innerHTML=`<section class="menu">
 <div class="feature">${art(GAME)}</div>
 <div class="eyebrow">${isDaily?'DAILY MIX · '+(mix.indexOf(GAME)+1)+' / 3':category.toUpperCase()}</div>
 <h1>${title}</h1><p>${rule}</p>
 <div class="tabs">${levels.map((v,i)=>`<button aria-pressed="${i===d}" data-mode="${i}">${v}<small>${games[GAME][6+i]}</small></button>`).join('')}</div>
 ${variantLabel?`<button id="variant" aria-pressed="${variant}">${variantLabel}<i></i></button>`:''}
 <div class="statline">${icon('star')} ${best.score?'Best '+best.score+' · '+(best.stars||0)+' stars'+(best.time?' · '+best.time+'s':'')+(best.flips?' · '+best.flips+' flips':''):'Set your first record'}</div>
 <button id="play" class="primary">${icon('play')} Play</button>
 <div class="actions"><button id="how">${icon('help')} How to play</button><button id="practice">Practice</button></div>
 </section>`;
 $$('[data-mode]').forEach((b,i)=>b.onclick=()=>{d=i;storage.set('mode_'+GAME,d);menu()});
 if(variantLabel)$('#variant').onclick=()=>{variant=!variant;menu()};
 $('#how').onclick=()=>guide(false);
 $('#practice').onclick=()=>start(true);
 $('#play').onclick=()=>storage.get('intro_'+GAME,false)?start():guide(true);
}
function guide(first){
 const samples=[
   'If the top row flashes, tap that row. With rotation, tap the right column.',
   'If you see ● ▲ ●, tap circle, triangle, circle.',
   'If you turn over two different cards, remember both positions for your next try. A ring changes the symbol.',
   'If the trail goes right, then down, start where the first dot lit up and follow those two moves.',
   'If a triangle becomes a circle, tap the new circle.',
   'If a starred disc moves left, follow it even when it bounces back to the right.',
   'For 1 back, choose Same when two circles appear in a row.',
   'For a horizontal bar, tap its leftmost square. Use Undo to try a different fit.',
   'For a star on the top row, try turning every wire in that row sideways.',
   'If a square points to a star, choose the star whenever the square lock appears.'
 ];
 const dialog=document.createElement('dialog');
 dialog.innerHTML=`<div class="example">${art(GAME)}</div><h2>${title}</h2><p>${guides[GAME]}</p><p class="sample">${samples[GAME]}</p><button class="primary">${first?'Got it · Play':'Got it'}</button>`;
 screenEl.append(dialog);
 dialog.querySelector('button').onclick=()=>{storage.set('intro_'+GAME,true);dialog.close();dialog.remove();if(first)start()};
 dialog.oncancel=()=>dialog.remove();dialog.showModal();
}
function start(training=false,retry=null){
 beep(2);mode='playing';paused=false;practice=training;
 seed=isDaily&&!practice?today+'-'+GAME+'-'+d:Math.random().toString(36);
 round=score=stars=streak=longest=hits=attempts=seconds=flips=extra=bonus=0;
 lives=3;missed=null;
 screenEl.innerHTML=`<div id="run">
 <div class="stats"><div><small>${practice?'Practice':'Score'}</small><b id="score"></b></div>
 <div><small>Best</small><b>${record(GAME,d,variant).score||'—'}</b></div>
 <div><small>${GAME===2?'Flips':GAME===6?'Hits':'Round'}</small><b id="round"></b></div>
 <div><small>${[2,6].includes(GAME)||practice?'Streak':'Lives'}</small><b id="lives"></b></div></div>
 <div class="message" aria-live="polite"></div><div class="track"><div id="bar"></div></div>
 <div id="arena"></div><div id="tray"></div>
 <div class="controls"><button id="reset">${icon('reset')} Restart</button><span>${levels[d]}${variant?' +':''}</span><button id="pause">${icon('pause')} Pause</button></div></div>
 <div id="paused" hidden><h2>Paused</h2><button class="primary" id="resume">Resume</button><button id="menu">Game menu</button></div>`;
 $('#reset').onclick=()=>start(practice);$('#pause').onclick=$('#resume').onclick=pause;$('#menu').onclick=menu;
 next(retry);
}
function pause(){
 if(mode!=='playing')return;
 paused=!paused;$('#run').hidden=paused;$('#paused').hidden=!paused;last=performance.now();
 if(paused)$('#resume').focus();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='playing'&&!paused)pause()});
addEventListener('pagehide',()=>{if(mode==='playing'&&!paused)pause()});
addEventListener('keydown',e=>{
 if(mode!=='playing'||e.repeat)return;
 if(['Escape','p','P'].includes(e.key))pause();
 if(!paused&&e.key.startsWith('Arrow')){
  const items=$$('.cell'),index=items.indexOf(document.activeElement),cols=Number($('.grid')?.style.getPropertyValue('--cols'));
  if(index>=0){e.preventDefault();items[index+({ArrowLeft:-1,ArrowRight:1,ArrowUp:-cols,ArrowDown:cols})[e.key]]?.focus()}
 }
});
function hud(){
 $('#score').textContent=practice?'—':score;
 $('#round').textContent=GAME===2?flips:GAME===6?hits+'/10':round+'/'+rounds;
 $('#lives').textContent=[2,6].includes(GAME)||practice?streak:'♥'.repeat(lives)||'0';
}
function say(message){$('.message').textContent=message}
function arena(html){$('#arena').innerHTML=html}
function tray(html=''){$('#tray').innerHTML=html}
function board(cols,count,draw,click,style=''){
 arena(`<div class="grid ${style}" style="--cols:${cols};--rows:${count/cols}">${range(count).map(i=>`<button class="cell" aria-label="Cell ${i+1}" data-i="${i}">${draw(i)}</button>`).join('')}</div>`);
 const cells=$$('.cell');
 cells.forEach((b,i)=>b.onclick=()=>{if(!paused&&!inputLock)click?.(i,b)});
 return cells;
}
function mark(ok){
 attempts++;
 if(ok){hits++;streak++;longest=Math.max(streak,longest);score+=10+Math.min(streak,10);beep(4)}
 else{errors++;streak=0;beep(-10,.24);missed={roundSeed,extra}}
 hud();
}
function next(retry){
 cancel();round++;errors=0;tray();arena('');hud();
 roundSeed=retry?.roundSeed??seed+'-'+round;extra=retry?.extra??Math.min(2,Math.floor(bonus/2));
 rng=randomSource(roundSeed);
 game();
}
function complete(message,delay=1050){
 cancel();inputLock=true;tray();say(message);const clean=!errors;
 if(clean){stars++;bonus++;score+=50;beep(9,.27)}
 else if(!practice&&![2,6].includes(GAME))lives--;
 hud();$('#arena').inert=true;
 wait(delay,()=>{
  $('#arena').inert=false;
  if(round>=rounds||!lives||practice)finish();else next();
 });
}
function finish(){
 mode='end';cancel();
 const old=record(GAME,d,variant),accuracy=Math.round(hits/Math.max(1,attempts)*100);
 const time=Math.ceil(seconds);
 const finished=round===rounds&&lives>0;
 const newBest=!practice&&score>(old.score||0);
 let saved=true;
 if(!practice){
  const result={score:Math.max(score,old.score||0),stars:Math.max(stars,old.stars||0),streak:Math.max(longest,old.streak||0),time:old.time,flips:old.flips};
  if(finished&&accuracy===100) result.time=Math.min(old.time||Infinity,time);
  if(GAME===2)result.flips=Math.min(flips,old.flips||Infinity);
  saved=storage.set(key(GAME,d,variant),result);
  if(isDaily&&finished) saved=storage.set('daily_'+today+'_'+GAME,true)&&saved;
 }
 const more=mix.find(i=>i!==GAME&&!storage.get('daily_'+today+'_'+i,false))??mix[mix.indexOf(GAME)+1];
 screenEl.innerHTML=`<section class="summary">
 <div class="eyebrow">${practice?'PRACTICE · UNSCORED':newBest&&saved?'NEW BEST':levels[d].toUpperCase()}</div>
 <h1>${!lives?'Out of lives':accuracy===100?'Perfect run!':'Run complete'}</h1>
 <div class="stars">${range(rounds).map(i=>`<span class="${stars>i?'won':''}">${icon('star')}</span>`).join('')}</div>
 <h2>${practice?'Practice':score+' points'}</h2>
 <p>${accuracy}% accuracy · ${longest} best streak · ${time}s</p>
 ${GAME===2?'<p>'+flips+' flips</p>':''}
 ${!saved?'<p>Storage unavailable. Results are temporary.</p>':''}
 ${isDaily&&finished&&!practice?`<a class="primary" href="../${more==null?'index.html':href(more,true)}">${more==null?'Mix complete · Hub':'Next game'} ${icon('arrow')}</a>`:''}
 <button class="primary" id="again">Play again</button>
 ${missed?'<button id="retry">Practice missed round</button>':''}
 <button id="menu">Game menu</button></section>`;
 $('#again').onclick=()=>start(practice);$('#menu').onclick=menu;if(missed)$('#retry').onclick=()=>start(true,missed);
}
// Tap a set of cells. A wrong guess ends the round and reveals the answer.
function selectSet(cells,goal,describe){
 let found=0;
 say(describe(goal.length));
 cells.forEach((el,i)=>el.onclick=()=>{
  if(paused||inputLock||el.classList.contains('hit'))return;
  const ok=goal.includes(i);
  mark(ok);el.classList.add(ok?'hit':'miss');
  if(ok){found++;say(describe(goal.length-found))}
  if(!ok||found===goal.length){
    goal.forEach(j=>cells[j].classList.add('answer'));
    complete(ok?'Perfect recall!':'Look for the outlined answers',ok?850:2200);
  }
 });
}
menu();
