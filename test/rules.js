const fs=require('fs'),vm=require('vm'),A=require('assert');
const h=fs.readFileSync(__dirname+'/../public/index.html','utf8');
const src=h.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
vm.runInThisContext(src+';globalThis.E={at,home,newGame,legal,play,think,make,unmake,key,inCheck,attacked,count,clone,gen}');
const {at,home,newGame,legal,play,think,make,unmake,key,inCheck,count,clone,gen}=E;
let s=newGame();for(let p=0;p<4;p++)A.equal(legal(s,p).length,20);
const empty=()=>{const s=newGame();s.b=s.b.map(q=>q>0?0:q);s.cas=Array(8).fill(0);return s};
const put=(s,p,t,r,c)=>{s.b[at(r,c)]=p*8+t;if(t==6)s.k[p]=at(r,c)};
const mv=(s,f,t)=>legal(s).find(m=>m.f===f&&m.t===t);
// kings in corners of arms, far apart
const K=()=>{const s=empty();put(s,0,6,13,3);put(s,1,6,3,0);put(s,2,6,0,10);put(s,3,6,10,13);return s};
// castling all colours, both sides
for(let p=0;p<4;p++){const s=newGame();for(const x of[1,2,3,5,6])s.b[home(p,x)]=0;s.turn=p;
 const l=legal(s).filter(m=>m.rf);A.equal(l.length,2);for(const m of l){const n=play(s,m);A.equal(n.b[m.rt],p*8+4);A.equal(n.k[p],m.t)}}
// en passant: red double step, taken by yellow two turns later; perpendicular blue too
s=K();put(s,0,1,12,5);put(s,2,1,10,6);put(s,1,1,10,4)/*attacks col5 rows 9,11*/;put(s,2,4,0,9);
let n=play(s,mv(s,at(12,5),at(10,5)));A.equal(n.turn,1);
let e=mv(n,at(10,4),at(11,5));A(e&&e.ep===at(10,5));let n2=play(n,e);A.equal(n2.b[at(10,5)],0);
n2=play(n,legal(n).find(m=>(n.b[m.f]&7)===6));A.equal(n2.turn,2);e=mv(n2,at(10,6),at(11,5));A(e&&e.ep);
// expires after red moves again
let z=n2;for(let i=0;i<3;i++)z=play(z,legal(z).find(m=>(z.b[m.f]&7)===6));A.equal(z.ep[0],0);
// promotion: far edge and wing
s=K();put(s,0,1,1,5);A.equal(legal(s).filter(m=>m.f===at(1,5)).length,4);
s=K();put(s,0,1,4,1);A.equal(legal(s).filter(m=>m.f===at(4,1)&&m.pr).length>=4,true);
// king capture: red moves away a blocker, blue rook hits yellow king
s=K();put(s,2,6,5,12);put(s,1,4,5,2);put(s,0,2,5,7);n=play(s,legal(s).find(m=>m.f===at(5,7)));
A(inCheck(n,2));n=play(n,mv(n,at(5,2),at(5,12)));A.equal(n.alive[2],0);A.equal(n.events[0].t,'king');A.equal(n.turn,3);
// mate two alive -> win; stalemate -> draw
s=K();s.alive=[1,0,1,0];s.b=s.b.map(q=>q>0&&!s.alive[q>>3]?0:q);put(s,0,4,1,3);put(s,0,4,5,5);
n=play(s,mv(s,at(5,5),at(0,5)));A.deepEqual(n.over,{win:0});
// undo integrity + full bot games
// ripetizione: due re e torri avanti e indietro -> patta alla terza
{let s=K();s.alive=[1,0,1,0];s.b=s.b.map(q=>q>0&&!s.alive[q>>3]?0:q);put(s,0,4,10,3);const H=[s];const seen=k=>H.filter(x=>(x.key??=key(x))===k).length;
const go=[[at(13,3),at(13,4)],[at(0,10),at(0,9)],[at(13,4),at(13,3)],[at(0,9),at(0,10)]];let i=0;
while(!s.over&&i<20){s.lg??=legal(s);s=play(s,mv(s,...go[i++%4]),seen);A.equal(s.lg,undefined);H.push(s)}A.equal(i,8);A.equal(s.over.draw,'stessa posizione tre volte')}
let r=0,stats=[];
for(let g=0;g<+(process.argv[2]??1);g++){let s=newGame(),H=[s],i=0;const seen=k=>H.filter(x=>(x.key??=key(x))===k).length;const ev=[];
 while(!s.over&&i<1500){const k=key(s);for(const m of gen(s,s.turn)){const u=make(s,m);unmake(s,m,u)}A.equal(key(s),k);
  const m=think(s,25,seen);A.equal(key(s),k);A(legal(s).some(x=>x.f===m.f&&x.t===m.t));s=play(s,m,seen);H.push(s);ev.push(...s.events.map(e=>e.t+e.p+'@'+i));i++;
  for(let p=0;p<4;p++)if(s.alive[p])A.equal(s.b[s.k[p]],p*8+6)}
 console.log(i,JSON.stringify(s.over),ev.join(' '))}
console.log('ok');
