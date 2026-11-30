const fs=require('fs');
eval(fs.readFileSync('core.js','utf8')+`
function left(g){return g.goals.reduce((a,x)=>a+Math.max(0,x.left),0);}
function bot(g,skill){ const ms=listMoves(g); if(Math.random()>skill)return ms[rnd(ms.length)];
  let best=null,bs=-1; for(const m of ms){ const cg=cloneGame(g); const before=left(cg); const r=move(cg,m[0],m[1]); let s=before-left(cg)+0.3*r.steps.reduce((a,st)=>a+st.created.length,0)+Math.random()*0.2; if(cg.won)s+=100; if(s>bs){bs=s;best=m;} } return best;}
const arg=process.argv[2]||'check';
function run(L,N,skill){let w=0,st=0;for(let k=0;k<N;k++){const g=createGame(L);while(!g.won&&!g.lost){const m=bot(g,skill);move(g,m[0],m[1]);}if(g.won){w++;st+=starsFor(g);}}return [w/N,st/Math.max(1,w)];}
const which=process.argv[3]; LEVELS.forEach((L,i)=>{ if(arg==='hard'){ const [w,s]=run(hardOf(L),80,0.8); console.log(L.name,'ZOR',hardOf(L).moves+'h',Math.round(w*100)+'%'); } else if(i>=10){ const [w,s]=run(L,100,0.8); console.log(L.name,L.moves+'h',Math.round(w*100)+'%/'+s.toFixed(1)); } });
`);