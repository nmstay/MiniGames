// Every board depends only on its seed, difficulty and round.
function randomSource(seed) {
  let x = 1779033703;
  for(const ch of String(seed)) x = Math.imul(x ^ ch.charCodeAt(0), 3432918353);
  return () => {
    let t = x += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const range = n => Array.from({length:n},(_,i)=>i);
function shuffle(items, rng) {
  const a = [...items];
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(rng()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
const sameSet = (a,b) => a.length===b.length && a.every(x=>b.includes(x)) && b.every(x=>a.includes(x));
function rotateIndexCW(i,n){return i%n*n+n-1-Math.floor(i/n)}
function neighbor(i,dir,n) {
  const j=i+[-n,1,n,-1][dir];
  return j<0||j>=n*n||(dir%2&&Math.floor(j/n)!==Math.floor(i/n))?-1:j;
}
function pathBoard(n,count,rng){
  function walk(path){
    if(path.length===count) return path;
    for(const dir of shuffle(range(4),rng)){
      const j=neighbor(path.at(-1),dir,n);
      if(j<0||path.includes(j)) continue;
      const found=walk([...path,j]);
      if(found) return found;
    }
  }
  return walk([Math.floor(rng()*n*n)]);
}
function shiftBoard(d,extra,rng){
  const n=[6,12,16][d], before=range(n).map(()=>Math.floor(rng()*8));
  const changed=shuffle(range(n),rng).slice(0,d+1+Math.min(1,extra));
  const after=before.map((v,i)=>changed.includes(i)?(v+1+Math.floor(rng()*7))%8:v);
  return {before,after,changed};
}
function echoBoard(lag,rng){
  const expected=shuffle(range(10).map(i=>i<5),rng);
  const stream=range(lag).map(()=>Math.floor(rng()*7));
  for(const hit of expected){
    const past=stream[stream.length-lag];
    stream.push(hit?past:(past+1+Math.floor(rng()*6))%7);
  }
  return {expected,stream};
}
// Discs move in a 100-unit arena. Equal-mass collisions exchange normal velocities.
function orbitBoard(d,rng){
  return shuffle(range(9),rng).slice(0,4+2*d).map(i=>{
    const a=rng()*2*Math.PI;
    return {x:18+i%3*32,y:18+Math.floor(i/3)*32,vx:Math.cos(a),vy:Math.sin(a)};
  });
}
function moveDiscs(discs,dt){
  for(const p of discs){p.x+=dt*p.vx;p.y+=dt*p.vy}
  for(let pass=0;pass<4;pass++){
    for(let i=0;i<discs.length;i++){
      const p=discs[i];
      for(let j=0;j<i;j++){
        const q=discs[j],dx=p.x-q.x,dy=p.y-q.y,r=Math.hypot(dx,dy)||0.001;
        if(r>=18) continue;
        const x=dx/r,y=dy/r,b=(18-r)/2;
        p.x+=x*b;p.y+=y*b;q.x-=x*b;q.y-=y*b;
        const speed=Math.min(0,(p.vx-q.vx)*x+(p.vy-q.vy)*y);
        p.vx-=speed*x;p.vy-=speed*y;q.vx+=speed*x;q.vy+=speed*y;
      }
    }
    for(const p of discs){
      for(const axis of ['x','y']){
        if(p[axis]<9||p[axis]>91){
          p['v'+axis]=Math.abs(p['v'+axis])*(p[axis]<9?1:-1);
          p[axis]=Math.min(91,Math.max(9,p[axis]));
        }
      }
    }
  }
}
// Polyomino offsets adapted from the original Brick Fit prototype.
// The first occupied square is the anchor, including pieces with a top-left gap.
const shapes=[[[0,0],[0,1]],[[0,0],[1,0]],[[0,0],[0,1],[0,2]],
  [[0,0],[1,0],[2,0]],[[0,0],[0,1],[1,0],[1,1]],[[0,0],[1,0],[1,1]],
  [[0,0],[0,1],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,1]],
  [[0,0],[1,0],[2,0],[1,1]],[[0,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[2,0],[2,1]]];
function placement(n,piece,anchor,used){
  const cells=[];
  for(const [dr,dc] of piece){
    const r=Math.floor(anchor/n)+dr,c=anchor%n+dc;
    if(anchor<0||r>=n||c>=n||used.includes(r*n+c)) return null;
    cells.push(r*n+c);
  }
  return cells;
}
function blueprint(d,rng){
  const n=4+d,goal=[],pieces=[];
  for(let i=0;i<2+d;i++){
    let options=[];
    for(const piece of shuffle(shapes.slice(0,d?12:8),rng)){
      for(const anchor of shuffle(range(n*n),rng)){
        const cells=placement(n,piece,anchor,goal);
        if(cells && (!i||cells.some(j=>range(4).some(k=>goal.includes(neighbor(j,k,n)))))){
          options.push({piece,cells,anchor});
          break;
        }
      }
    }
    const chosen=options[0];
    if(!options.length){
      return {n,pieces:range(d+2).map(j=>({piece:shapes[j%2?2:0],anchor:j*n})),
        goal:range(d+2).flatMap(j=>range(j%2?3:2).map(k=>j*n+k))};
    }
    goal.push(...chosen.cells);
    pieces.push(chosen);
  }
  return {n,pieces:shuffle(pieces,rng),goal};
}
// N,E,S,W are bits 1,2,4,8. Flood only through reciprocal wires.
const turn = mask => (mask<<1 & 15) | mask>>3;
function power(board,n,source){
  const live=new Set([source]);
  for(const i of live){
    for(const dir of range(4)){
      const j=neighbor(i,dir,n);
      if(j>=0&&(board[i]&(1<<dir))&&(board[j]&(1<<((dir+2)%4)))) live.add(j);
    }
  }
  return live;
}
function circuit(d,rng){
  const n=4+d, rows=[3,4,6][d],source=Math.floor(rows/2)*n;
  const sockets=range(rows).map(r=>r*n+n-1);
  const goal=shuffle(sockets,rng).slice(0,d+1);
  const solved=Array(n*rows).fill(0);
  // A fixed supply rail feeds tap switches. Harder boards also have branched wires.
  for(let r=0;r<rows;r++){
    const i=r*n;
    solved[i]=2|(r?1:0)|(r<rows-1?4:0);
    for(let j=1;j<n-2;j++) solved[i+j]=10;
    solved[i+n-2]=goal.includes(i+n-1)?10:5;
    solved[i+n-1]=8;
  }
  for(let r=0;r<rows-1;r++){
    if(!d||rng()<.35) continue;
    const a=r*n+1+Math.floor(rng()*(n-3));
    solved[a]|=4; solved[a+n]|=1;
  }
  const start=[...solved];
  for(const i of range(start.length)){
    if(i%n===0||sockets.includes(i)) continue;
    for(let k=Math.floor(rng()*4);k>0;k--) start[i]=turn(start[i]);
  }
  const live=power(start,n,source);
  if(sameSet(goal,sockets.filter(i=>live.has(i))))start[goal[0]-1]=5;
  return {n,source,sockets,goal,start,solved};
}
function vaultBoard(d,rng){
  const locks=shuffle(range(8),rng).slice(0,d+2),keys=shuffle(range(8),rng).slice(0,d+2);
  return {locks,keys,tray:shuffle(keys,rng),order:shuffle(range(d+2),rng)};
}
