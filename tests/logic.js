const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const src=fs.readFileSync('src/logic.js','utf8');
const sandbox={assert};
vm.runInNewContext(src+`
for(let d=0;d<3;d++){
 const n=4+d;
 for(const i of range(n*n)){
  let j=i;
  for(let k=0;k<4;k++)j=rotateIndexCW(j,n);
  assert.equal(i,j);
 }
 assert.equal(rotateIndexCW(0,n),n-1);
 for(let seed=0;seed<500;seed++){
  const rng=randomSource(seed);
  const p=pathBoard(n,[4,6,9][d]+seed%3,rng);
  assert.equal(p.length,new Set(p).size);
  assert(p.slice(1).every((v,i)=>range(4).some(j=>neighbor(p[i],j,n)===v)));
  const s=shiftBoard(d,seed%3,rng);
  assert(sameSet(s.changed,range(s.after.length).filter(i=>s.after[i]!==s.before[i])));
  const e=echoBoard(d+1,rng);
  assert.equal(e.expected.filter(Boolean).length,5);
  e.expected.forEach((v,i)=>assert.equal(v,e.stream[i]===e.stream[i+d+1]));
  const b=blueprint(d,rng);
  const used=[];
  for(const {piece,anchor} of b.pieces)used.push(...placement(n,piece,anchor,used));
  assert(sameSet(used,b.goal));assert.equal(b.pieces.length,d+2);
  assert.equal(placement(n,shapes[0],n-1,[]),null);
  assert.equal(placement(n,shapes[0],0,[1]),null);
  const c=circuit(d,rng);
  for(let i=0;i<c.start.length;i++){
   let v=c.start[i];
   for(let j=0;j<4&&v!==c.solved[i];j++)v=turn(v);
   assert.equal(v,c.solved[i]);
  }
  for(const [board,valid] of [[c.solved,true],[c.start,false]]){
   const live=power(board,n,c.source);
   assert.equal(sameSet(c.sockets.filter(i=>live.has(i)),c.goal),valid);
  }
  const v=vaultBoard(d,rng);
  assert(sameSet(v.keys,v.tray));assert.equal(new Set(v.locks).size,d+2);
  const discs=orbitBoard(d,rng);
  if(seed<30)for(let t=0;t<(300+d*200);t++){
   moveDiscs(discs,.305);
   discs.forEach((a,i)=>{
    assert(a.x>=9&&a.x<=91&&a.y>=9&&a.y<=91);
    for(const b of discs.slice(i+1))assert(Math.hypot(a.x-b.x,a.y-b.y)>16.5);
   });
  }
 }
}
`,sandbox);
const list=JSON.parse(fs.readFileSync('sw.js','utf8').match(/assets=(\[.*\]);/)[1]);
assert.equal(list.filter(x=>x.endsWith('html')).length,11);
for(const file of list){
 assert(fs.existsSync(file),file);
 if(!file.endsWith('.html'))continue;
 const data=fs.readFileSync(file,'utf8');
 new vm.Script(data.split('<script>')[1].split('</script>')[0]);
 assert(!/https?:\/\/|\b(alert|prompt|confirm)\s*\(/.test(data));
 assert(!/beforeinstallprompt|id="install"|id="bar"|class="track"/.test(data));
 if(file!=='index.html')assert(data.includes('../index.html'));
}
console.log('PASS: 1500 seeded puzzles per generator, rotation, paths, discs, echo, vault, 11 pages and all offline assets');
