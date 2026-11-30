const fs=require('fs');
eval(fs.readFileSync('core.js','utf8')+`
function bot(g){ const ms=listMoves(g); if(Math.random()>0.8)return ms[rnd(ms.length)];
  let best=null,bs=-1e9; for(const m of ms){ const cg=cloneGame(g); cg.grid.forEach(r=>r.forEach(t=>{}));const before=cg.goals[0].left; const r=move(cg,m[0],m[1]); let s=before-cg.goals[0].left+0.6*r.steps.reduce((a,st)=>a+st.created.length,0)+Math.random()*0.2; if(cg.won)s+=1000; if(s>bs){bs=s;best=m;} } return best;}
function check(g){ for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){const t=g.grid[r][c]; if(!t)throw 'hole '+r+','+c; if((r>=ROWS-g.lava)!==(t.kind==='lava'))throw 'lava mismatch'; } if(findRuns(g.grid).length)throw 'runs'; }
const mode=process.argv[2];
LEVELS.forEach((L,i)=>{ const H=hardOf(L); const N=mode==='dmg'?40:70; let w=0,dm=[],lav=0;
 for(let k=0;k<N;k++){ const g=createGame(mode==='dmg'?{...H,hp:9999,goals:[{type:'boss',n:9999}]}:H); if(mode==='dmg'){g.boss.max=H.hp*1;}
  while(!g.won&&!g.lost){const m=bot(g); if(!m)throw 'no move'; move(g,m[0],m[1]); check(g);} if(g.won)w++; dm.push(9999-g.boss.hp); lav+=g.lava; }
 dm.sort((a,b)=>a-b);
 console.log(L.name,H.moves+'h hp'+H.hp, mode==='dmg'?('hasar p25='+dm[Math.floor(N*.25)]+' p50='+dm[Math.floor(N*.5)]+' p75='+dm[Math.floor(N*.75)]):('kazanma '+Math.round(w/N*100)+'%'),'lav ort',(lav/N).toFixed(1)); });
`);
