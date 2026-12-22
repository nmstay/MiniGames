// Pair Match. Each fruit has a distinct silhouette, expression and internal markings.
const fruits=[
 {name:'Strawberry',draw:strawberry},
 {name:'Watermelon',draw:()=>
   pathShape('M50 10L5 67Q49 115 95 67Z',mint)
   +pathShape('M50 10L10 60Q50 102 90 60Z','#fff6bd',2)
   +pathShape('M50 10L15 54Q50 92 85 54Z','#ff5464',2)
   +[[-8,0],[6,0],[16,12],[-18,13],[0,27]].map(([x,y])=>oval(50+x,31+y,2.2,3.6,ink,0)).join('')+smile(50,47,.85)},
 {name:'Pineapple',draw:()=>
   pathShape('M40 42L17 14L40 21L49 3L59 21L84 13L63 43Z',mint)
   +pathShape('M17 62Q16 30 50 30Q83 30 83 62V68Q83 94 50 94Q17 94 17 68Z',gold)
   +pathShape('M23 45L36 36L48 45L60 36L76 45M22 72L36 82L50 73L64 82L78 72','none',4,'#f39720')
   +smile(50,57,1.04,2)},
 {name:'Cherries',draw:()=>
   pathShape('M25 62Q54 32 51 10Q50 31 77 58','none',5)
   +pathShape('M53 14Q81 -3 89 25Q68 32 53 14Z',mint)
   +oval(28,62,23,23,'#ff4055')+oval(70,70,24,24,'#ff346a')
   +shine('M13 57q2-6 8-8M55 62q2-5 8-7')+smile(28,64,.64,1)+smile(70,71,.68,2)},
 {name:'Pear',draw:()=>
   pathShape('M52 29Q45 14 59 6','none',6)
   +pathShape('M49 22Q24 23 23 6Q48 2 49 22Z',mint)
   +pathShape('M51 20C29 20 39 39 21 52C-18 105 117 111 79 52C63 36 71 20 51 20Z','#b6ef3f')
   +shine('M25 65q1-5 6-9')+smile(51,64,1.08)},
 {name:'Grapes',draw:()=>
   pathShape('M49 33Q54 11 35 7','none',5)
   +pathShape('M49 27Q54 1 81 10Q74 33 49 27Z',mint)
   +[[49,78],[34,60],[66,60],[21,39],[77,39],[49,35]].map(([x,y])=>oval(x,y,16,16,'#9852ec')).join('')
   +oval(50,51,22,21,'#c383ff')+shine('M11 36l4-5M68 34l4-4')+smile(50,50,.8,3)},
 {name:'Banana',draw:()=>
   pathShape('M70 7L84 11L81 26C106 72 41 111 7 71L12 63C51 73 73 37 67 26Z',gold)
   +pathShape('M13 69Q66 94 80 40','none',3,'#ed8d21')+pathShape('M70 7L84 11L81 18L68 14Z','#98623c')
   +`<g transform="rotate(-39 65 55)">${smile(65,55,.8,1)}</g>`},
 {name:'Apple',draw:()=>
   pathShape('M52 38Q54 13 40 8','none',6)
   +pathShape('M51 24Q57 1 83 7Q78 28 51 24Z',mint)
   +pathShape('M50 31C-3 7 -1 102 43 91Q50 87 58 91C98 102 106 7 50 31Z','#ff384a')
   +shine('M22 51q0-9 9-12')+smile(50,58,1.14)},
 {name:'Avocado',draw:()=>
   pathShape('M50 7C24 6 32 28 16 49C-14 109 116 110 84 49C69 27 75 7 50 7Z','#219b63')
   +pathShape('M50 14C31 14 38 34 22 54C3 98 99 99 77 53C62 35 68 14 50 14Z','#d5f777',2)
   +oval(50,67,16,15,'#b76b42')+shine('M42 63l4-4')+smile(50,39,.76,1)},
 {name:'Orange',draw:()=>
   oval(50,56,39,37,'#ff971d')
   +pathShape('M53 29Q25 32 19 8Q46 4 53 29Z',mint)
   +pathShape('M50 28L65 9','none',5)+shine('M21 52q0-7 9-13')
   +dot(70,73,2.4,'#d06900')+dot(77,67,2,'#d06900')+dot(64,78,2,'#d06900')+smile(50,55,1.05,2)},
 {name:'Kiwi',draw:()=>
   oval(50,50,43,43,'#bf763d')+oval(50,50,37,37,'#a1df38',2)+oval(50,50,23,20,'#fffbad',0)
   +range(15).map(j=>`<ellipse transform="rotate(${j*24} 50 50)" cx="50" cy="21" rx="2" ry="4.5" fill="${ink}"/>`).join('')
   +smile(50,49,.92,1)},
 {name:'Blueberry',draw:()=>
   oval(50,56,39,37,'#7794ff')
   +pathShape('M19 15L39 19L50 5L60 19L81 14L72 32L78 43L55 38L44 44L37 33L18 36L26 26Z','#5341ac')
   +shine('M22 55l3-8')+smile(50,61,1.12,3)}
];
function fruit(id){return picture(fruits[id].draw(),'fruit')}
