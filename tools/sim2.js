const fs=require('fs');
eval(fs.readFileSync('core.js','utf8')+`
function left(g){return g.goals.reduce((a,x)=>a+Math.max(0,x.left),0);}
function bot(g){ const ms=listMoves(g); if(Math.random()>0.8)return ms[rnd(ms.length)];
  let best=null,bs=-1; for(const m of ms){ const cg=cloneGame(g); const before=left(cg); const r=move(cg,m[0],m[1]); let s=before-left(cg)+0.3*r.steps.reduce((a,st)=>a+st.created.length,0)+Math.random()*0.2; if(s>bs){bs=s;best=m;} } return best;}
// her bölüm için: hamle sonunda hedef başına ilerleme dağılımı (hedefler çok büyük tutulur)
LEVELS.forEach((L,i)=>{ const N=60; const big={...L,goals:L.goals.map(x=>({...x,n:999}))}; const prog=L.goals.map(()=>[]);
 for(let k=0;k<N;k++){ const g=createGame(big); while(g.moves>0){const m=bot(g);move(g,m[0],m[1]);} g.goals.forEach((x,j)=>prog[j].push(999-x.left)); }
 console.log(L.name,L.moves+'h',prog.map(p=>{p.sort((a,b)=>a-b);return 'p20='+p[Math.floor(N*0.2)]+' p50='+p[Math.floor(N*0.5)]+' p80='+p[Math.floor(N*0.8)];}).join(' | ')); });
`);
