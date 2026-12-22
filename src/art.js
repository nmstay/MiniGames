// Inline drawings use one 100-unit coordinate system so the smallest cards stay sharp.
const ink='#301d49',cream='#fffaf0',mint='#40dc93',gold='#ffd338',pink='#ff6594';
const pathShape=(d,fill='none',w=3.6,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const oval=(x,y,r,h,fill,w=3.6)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${fill}" stroke="${ink}" stroke-width="${w}"/>`;
const dot=(x,y,r,fill=ink)=>oval(x,y,r,r,fill,0);
const shine=d=>pathShape(d,'none',4,'#fff9db');
const sparkle=(x,y,r,color=cream)=>pathShape(`M${x} ${y-r}q1 ${r} ${r} ${r}q-${r} 1 -${r} ${r}q-1 -${r} -${r} -${r}q${r} -1 ${r} -${r}`,color,0);
function smile(x,y,scale=1,mood=0){
 const eye=(cx)=>oval(cx,0,3.5,5.7,ink,0)+dot(cx+1,-2,1.2,'white');
 const eyes=mood===2?pathShape('M-20 0q5-9 10 0M10 0q5-9 10 0'):eye(-15)+(mood===1?pathShape('M11 -3l8 3-8 3'):eye(15));
 const mouth=mood===3?oval(0,6,3,4,ink,0):mood===2?pathShape('M-6 4Q0 20 6 4Z',ink,2):pathShape('M-5 4q5 7 10 0','none',3);
 return `<g transform="translate(${x} ${y}) scale(${scale})">${oval(-20,6,5,2.6,'#ff8294',0)+oval(20,6,5,2.6,'#ff8294',0)+eyes+mouth}</g>`;
}
const picture=(art,cls='drawing-icon')=>`<svg class="${cls}" viewBox="0 0 100 100" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art}</svg>`;
function strawberry(){
 return pathShape('M50 24C-17 13 15 86 48 94C75 94 121 14 50 24Z','#ff415b')
  +pathShape('M46 24Q37 6 20 13L32 25Q14 28 15 41L41 32L49 44L58 31L82 39Q82 26 66 24L80 12Q63 9 54 21L56 6H46Z',mint)
  +shine('M24 47l-1 5')
  +[[33,42],[65,43],[77,49],[36,71],[52,79],[63,70]].map(([x,y])=>oval(x,y,2.1,3.4,'#ffe983',0)).join('')+smile(50,56,1,1);
}
function art(i){
 const body=[
  ()=>range(9).map(k=>`<rect x="${9+k%3*28}" y="${9+Math.floor(k/3)*28}" width="25" height="25" rx="7" stroke="${ink}" stroke-width="3" fill="${[1,3,8].includes(k)?gold:k===4?pink:cream}"/>`).join('')+smile(49,49,.43),
  ()=>pathShape('M25 65V24L81 10V62H69V30L38 38V65Z','#994ffd')+oval(25,69,20,18,gold)+oval(70,65,21,18,'#ff6796')+smile(25,67,.59)+smile(70,64,.6,2)+sparkle(50,19,9),
  strawberry,
  ()=>pathShape('M8 69Q-2 45 19 43H49Q69 43 68 24','none',13,ink)+pathShape('M8 69Q-2 45 19 43H49Q69 43 68 24','none',6,cream)+oval(15,74,11,11,pink)+pathShape('M67 70C12 16 64-5 86 14Q109 34 67 70Z','#fe6158')+oval(68,32,17,17,cream)+smile(68,32,.64)+oval(67,82,20,4,ink,0),
  ()=>pathShape('M13 39L21 16L42 20L54 7L69 25L87 27L80 48L91 64L71 72L66 92L45 83L25 90L21 70L4 58Z',gold)+oval(37,49,17,21,cream)+oval(67,46,16,20,cream)+oval(44,49,7,11,ink,0)+oval(74,46,7,11,ink,0)+dot(46,45,2,cream)+dot(76,42,2,cream),
  ()=>oval(49,50,33,33,'#b694ff')+shine('M28 35q3-6 11-8')+pathShape('M72 25C126 -5 80 72 17 79Q-7 79 15 54Q10 78 64 46Q94 26 72 25Z',gold)+smile(43,42,.82,1)+sparkle(81,78,10)+dot(17,22,5,cream),
  ()=>pathShape('M13 55V42C13 -5 87 -5 87 42V55H76V42C76 11 24 11 24 42V55Z',pink)+oval(50,58,34,30,cream)+smile(50,57,1.13,2)+[6,73].map(x=>`<rect x="${x}" y="42" width="21" height="35" rx="10" stroke="${ink}" stroke-width="4" fill="#7860ef"/>`).join(''),
  ()=>pathShape('M8 8H59V33H34V59H8Z',gold)+pathShape('M38 37H64V64H91V90H38Z',pink)+pathShape('M65 8H91V59H69V29H65Z',cream)+pathShape('M8 64H33V90H8Z',mint)+smile(52,54,.48)+smile(21,77,.46,2),
  ()=>pathShape('M23 34V16H8M77 33V16H91M50 65V87H85','none',6)+dot(9,16,7)+dot(90,16,7)+dot(85,87,7)+pathShape('M52 6L18 53H40L32 91L82 37H59L72 6Z',gold)+smile(51,43,.72),
  ()=>pathShape('M25 50V34C25 2 75 2 75 34V50H62V34C62 19 38 19 38 34V50Z',cream)+`<rect x="14" y="39" width="72" height="51" rx="14" fill="${gold}" stroke="${ink}" stroke-width="4"/>`+smile(50,60,1.12,1)+shine('M23 54q0-6 6-6')
 ][i]();
 return `<span class="art" style="--tone:${games[i][4]}">${picture(body)}</span>`;
}
