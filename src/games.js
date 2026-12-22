// game 0
function game(){
 const n=d+4,size=3+d+extra;
 const preview=shuffle(range(n*n),rng).slice(0,size);
 const goal=preview.map(i=>variant?rotateIndexCW(i,n):i);
 const cells=board(n,n*n,()=>'',null);
 say('Remember '+size+' squares');
 preview.forEach(i=>cells[i].classList.add('lit'));
 wait(1650+150*d,()=>{
  cells.forEach(c=>c.classList.remove('lit'));
  say(variant?'↻ Rotate 90° clockwise':'Get ready');
  wait(variant?1050:320,()=>selectSet(cells,goal,left=>'Tap '+left+' more'+(variant?' · rotated ↻':'')));
 });
}
// game 1
function game(){
 const n=[4,6,9][d];
 const pads=range(3+d+extra).map(()=>Math.floor(rng()*n));
 const cells=board(d?3:2,n,i=>glyph(i),null,'pads');
 let step=0;
 function flash(){
  const i=pads[step];
  say('Watch · '+(++step)+' / '+pads.length);
  cells[i].classList.add('lit');beep(i*1.5,.29);
  wait(490-55*d,()=>{
   cells[i].classList.remove('lit');
   wait(210,step<pads.length?flash:recall);
  });
 }
 function recall(){
  if(variant)pads.reverse();
  let index=0;
  const instruction=()=>say((variant?'Reverse':'Repeat')+' · '+index+' / '+pads.length);
  instruction();
  cells.forEach((b,i)=>b.onclick=()=>{
   const ok=i===pads[index];mark(ok);
   if(!ok){
    b.classList.add('miss');cells[pads[index]].classList.add('answer');
    return complete('Outlined pad was next',2000);
   }
   beep(i*1.5);
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([{transform:'scale(.92)'},{transform:'scale(1)'}],160);
   index++;instruction();
   if(index===pads.length)complete('Sequence complete!');
  });
 }
 say('Watch the pads');wait(550,flash);
}
// game 2
function game(){
 const count=[6,8,12][d],ids=shuffle(range(fruits.length),rng).slice(0,count);
 const cards=shuffle([...ids,...ids],rng);
 let open=null,pairs=0,busy=false;
 say('Find '+count+' fruit pairs');
 const back='<span class="backface" aria-hidden="true">?</span>';
 function faceDown(b){
   b.classList.remove('turned');
   b.innerHTML=back;
   b.ariaLabel='Card '+(+b.dataset.i+1)+', face down';
 }
 const cells=board(4,count*2,()=>back,(i,b)=>{
   if(busy||i===open||b.classList.contains('hit'))return;
   flips++;hud();beep(2);
   b.innerHTML=fruit(cards[i]);
   b.ariaLabel='Card '+(i+1)+', '+fruits[cards[i]].name;
   b.classList.add('turned');
   if(open===null){open=i;return}
   const a=cells[open],match=cards[open]===cards[i];mark(match);busy=true;
   if(match){
    [a,b].forEach(el=>{el.classList.add('hit');el.ariaLabel+=', matched'});pairs++;
    say(pairs+' / '+count+' pairs');
    if(pairs===count)return complete('All pairs found!');
    busy=false;open=null;
   }else{
    wait(900,()=>{
     [a,b].forEach(faceDown);
     open=null;busy=false;
    });
   }
 },'pairs');
 cells.forEach(faceDown);
}
// game 3
function game(){
 const n=d+4,path=pathBoard(n,[4,6,9][d]+extra,rng);
 let pos=0,ready=false,pointer=null,previous=-1;
 const cells=board(n,n*n,()=>'<i class="dot"></i>',i=>{if(pointer===null)take(i)},'trail');
 function take(i){
  if(!ready||paused||i===path[pos-1])return;
  const ok=path[pos]===i;
  mark(ok);
  if(!ok){
   ready=false;cells[i].classList.add('miss');
   path.forEach((j,k)=>{cells[j].classList.add('answer');cells[j].textContent=k+1});
   return complete('Follow the numbered route',2300);
  }
  cells[i].classList.add('hit');cells[i].textContent=++pos;
  say('Trace · '+pos+' / '+path.length);
  if(pos===path.length){ready=false;complete('Trail complete!')}
 }
 const grid=$('.grid');
 grid.onpointerdown=e=>{
  if(!ready||!e.isPrimary||!e.target.closest('.cell'))return;
  pointer=e.pointerId;grid.setPointerCapture(pointer);
  previous=Number(e.target.closest('.cell').dataset.i);take(previous);
 };
 grid.onpointermove=e=>{
  if(pointer!==e.pointerId||!ready)return;
  const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cell');
  if(!el)return;
  const i=Number(el.dataset.i);if(i!==previous){previous=i;take(i)}
 };
 grid.onlostpointercapture=()=>{pointer=null};
 say('Watch the trail');
 function flash(){
  const i=path[pos];
  cells[i].textContent=++pos;cells[i].classList.add('lit');beep(pos);
  if(pos<path.length)return wait(340-35*d,flash);
  wait(850,()=>{
   cells.forEach(b=>{b.innerHTML='<i class="dot"></i>';b.classList.remove('lit')});
   if(variant)path.reverse();ready=true;pos=0;
   say((variant?'Trace backwards':'Trace the path')+' · '+path.length+' dots');
  });
 }
 wait(380,flash);
}
// game 4
function game(){
 const {before,after,changed}=shiftBoard(d,extra,rng),cols=d?4:3;
 say('Remember these shapes');
 const cells=board(cols,before.length,i=>glyph(before[i]),null,'shift');
 wait(2500+800*d,()=>{
  // Keep the board and its backgrounds stationary between the two views.
  cells.forEach(b=>b.innerHTML='<span class="cover" aria-hidden="true">?</span>');
  say('Look for changes');
  wait(950,()=>{
   cells.forEach((b,i)=>b.innerHTML=glyph(after[i]));
   selectSet(cells,changed,n=>'Find '+n+' changed '+(n===1?'tile':'tiles'));
  });
 });
}
// game 5
function game(){
 const discs=orbitBoard(d,rng),goal=shuffle(range(discs.length),rng).slice(0,d+1);
 arena(`<div class="field">${discs.map((p,i)=>`<button class="disc ${goal.includes(i)?'lit':''}" aria-label="Disc ${i+1}">${goal.includes(i)?'★':''}</button>`).join('')}</div>`);
 const cells=$$('.disc');
 function paint(){discs.forEach((p,i)=>{cells[i].style.left=p.x+'%';cells[i].style.top=p.y+'%'})}
 paint();say('Remember the stars');
 wait(1800,()=>{
  cells.forEach(b=>{b.textContent='';b.classList.remove('lit')});
  say('Keep tracking…');
  let ticks=0;
  const duration=3000+d*2000;
  wait(duration,()=>selectSet(cells,goal,n=>'Select '+n+' tracked '+(n===1?'disc':'discs')),(dt,elapsed)=>{
    while(ticks<Math.floor(Math.min(elapsed,duration)/10)){
     moveDiscs(discs,(.235+.035*extra)*(variant?.6:1));ticks++;
    }
    paint();
  });
 });
}
// game 6
function game(){
 const lag=d+1,{stream,expected}=echoBoard(lag,rng);
 let i=0;
 function show(){
  arena(`<div class="single">${glyph(stream[i])}</div>`);
  if(i<lag){
   say('Remember · '+(i+1)+' / '+lag);
   wait(1350,()=>{i++;arena('');wait(180,show)});
  }else{
   say('Same as '+lag+' back? · '+(i-lag+1)+'/10');
   tray(`<button id="different">${icon('no')} Different</button><button id="same">${icon('yes')} Same</button>`);
   $$('#tray button').forEach((b,k)=>b.onclick=()=>{
    const ok=expected[i-lag]===Boolean(k);mark(ok);tray();
    $('.single').classList.add(ok?'hit':'miss');
    if(!ok) tray(`<span>${lag} back</span>${glyph(stream[i-lag])}`);
    if(++i===stream.length)return complete(hits+' of 10 correct');
    say(ok?'Correct!':'Compare with the earlier shape');
    wait(ok?550:1550,()=>{arena('');tray();wait(180,show)});
   });
  }
 }
 show();
}
// game 7
function game(){
 const {n,goal,pieces}=blueprint(d,rng);
 const cells=board(n,n*n,()=>'',null);
 say('Memorize the silhouette');
 goal.forEach(i=>cells[i].classList.add('lit'));
 wait(3600+650*d-300*extra,()=>{
  let selected=0,placed=[];
  const used=()=>placed.flatMap(p=>p.cells);
  function paint(){
   cells.forEach((b,i)=>{
    const p=placed.find(p=>p.cells.includes(i));
    b.className='cell';b.innerHTML=p?glyph(p.index):'';
    b.onclick=()=>place(i);
   });
   say(selected<0?'Ready to check':'Tap the top-left square of block '+(selected+1));
   tray(pieces.map(({piece},i)=>`<button class="piece" aria-label="Block ${i+1}" aria-pressed="${selected===i}" ${placed.some(p=>p.index===i)?'disabled':''}><svg viewBox="0 0 32 32">${piece.map(([r,c])=>`<rect x="${1+c*10}" y="${1+r*10}" width="9" height="9" rx="2" fill="${colors[i]}"/>`).join('')}</svg></button>`).join('')+`<button id="undo" aria-label="Undo" ${placed.length?'':'disabled'}>${icon('reset')}</button>`+(selected<0?'<button id="check">Check</button>':''));
   $('#undo').onclick=()=>{selected=placed.pop().index;paint()};
   if($('#check'))$('#check').onclick=()=>{
    const ok=sameSet(used(),goal);mark(ok);
    cells.forEach((b,i)=>{if(goal.includes(i))b.classList.add('answer');else if(used().includes(i))b.classList.add('miss')});
    complete(ok?'Blueprint complete!':'Outline shows the blueprint',ok?950:2600);
   };
   $$('.piece').forEach((b,i)=>{
    b.onclick=()=>{selected=i;paint()};
    let moved=false;
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);moved=false};
    b.onpointermove=e=>{
     if(!b.hasPointerCapture(e.pointerId))return;
     const target=document.elementFromPoint(e.clientX,e.clientY-44)?.closest('.cell');
     cells.forEach(c=>c.classList.remove('ghost'));
     if(!target)return;
     moved=true;
     placement(n,pieces[i].piece,Number(target.dataset.i),used())?.forEach(j=>cells[j].classList.add('ghost'));
    };
    b.onpointerup=e=>{
     if(!moved)return;
     const target=document.elementFromPoint(e.clientX,e.clientY-44)?.closest('.cell');
     selected=i;paint();if(target)place(Number(target.dataset.i));
    };
    b.onpointercancel=()=>paint();
   });
  }
  function place(i){
   if(selected<0)return;
   const group=placement(n,pieces[selected].piece,i,used());
   if(!group){say('No room there · try another square');return}
   placed.push({cells:group,index:selected});beep(3+selected);
   selected=pieces.findIndex((_,j)=>!placed.some(p=>p.index===j));paint();
  }
  paint();
 });
}
// game 8
function game(){
 const {n,source,start,sockets,goal}=circuit(d,rng);
 let ready=false,live,history=[];
 const cells=board(n,start.length,()=>'',i=>{
   if(!ready||sockets.includes(i)||i%n===0)return;
   history.push(i);start[i]=turn(start[i]);paint();beep(1);
 },'wires');
 function paint(){
  live=power(start,n,source);
  cells.forEach((b,i)=>{
   const socket=sockets.includes(i);
   b.className='cell'+(ready&&live.has(i)?' powered':'')+(socket?' socket':'');
   b.innerHTML=socket?(!ready&&goal.includes(i)?'★':ready&&live.has(i)?'●':'○'):
    `<svg viewBox="0 0 40 40">${[1,2,4,8].map((bit,j)=>start[i]&bit?`<path d="M20 20V0" transform="rotate(${j*90} 20 20)"/>`:'').join('')}<circle cx="20" cy="20" r="${i%n?4:7}"/></svg>`;
   if(!ready&&socket&&goal.includes(i))b.classList.add('lit');
  });
  if(ready)$('#undo').disabled=!history.length;
 }
 say('Remember the starred sockets');paint();
 wait(2400+d*500-extra*250,()=>{
  ready=true;
  tray('<button id="undo">Undo</button><button id="check">Check</button>');paint();
  say('Turn wires · light '+goal.length+' on the right');
  $('#undo').onclick=()=>{const i=history.pop();start[i]=turn(turn(turn(start[i])));paint()};
  $('#check').onclick=()=>{
   const ok=sameSet(goal,sockets.filter(i=>live.has(i)));mark(ok);
   goal.forEach(i=>cells[i].classList.add('answer'));
   complete(ok?'Circuit connected!':'Outline shows the target sockets',ok?950:2350);
  };
 });
}
// game 9
function game(){
 const {locks,keys,tray:choices,order}=vaultBoard(d,rng);
 const pair=(l,k)=>`<div class="binding"><span>${glyph(l)}</span>${icon('arrow')}${glyph(k)}</div>`;
 say('Learn each lock → key pair');
 arena('<div class="bindings">'+locks.map((l,i)=>pair(l,keys[i])).join('')+'</div>');
 let remaining=d,step=0;
 function sort(){
  if(!remaining)return ask();
  say('Distraction · tap the triangle');
  const options=shuffle([1,0,2,3],rng);
  board(2,4,i=>glyph(options[i]),(i,b)=>{
   if(options[i]!==1){b.classList.add('miss');return}
   remaining--;sort();
  },'pads');
 }
 function ask(){
  const j=order[step];
  say('Choose the key · '+(step+1)+' / '+order.length);
  arena(`<div class="single lock">${glyph(locks[j])}</div>`);
  tray(shuffle(choices,rng).map(k=>`<button aria-label="Key ${k+1}">${glyph(k)}</button>`).join(''));
  $$('#tray button').forEach(b=>b.onclick=()=>{
   const ok=b.ariaLabel==='Key '+(keys[j]+1);mark(ok);tray();
   arena(pair(locks[j],keys[j]));say(ok?'Unlocked!':'This key fits');
   if(++step===order.length)complete(errors?'Review the last pair':'Vault unlocked!',1500);
   else wait(ok?700:1500,ask);
  });
 }
 wait(3600+1500*d-350*extra,sort);
}
