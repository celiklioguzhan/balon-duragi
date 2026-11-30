const fs=require('fs');
eval(fs.readFileSync('core.js','utf8')+`
function left(g){return g.goals.reduce((a,x)=>a+Math.max(0,x.left),0);}
function bot(g){ const ms=listMoves(g); if(Math.random()>0.8)return ms[rnd(ms.length)];
  let best=null,bs=-1e9; for(const m of ms){ const cg=cloneGame(g); const before=left(cg); const r=move(cg,m[0],m[1]); let s=before-left(cg)+0.4*r.steps.reduce((a,st)=>a+st.created.length,0)+Math.random()*0.2; if(cg.won)s+=1000; if(s>bs){bs=s;best=m;} } return best;}
function chk(g){ for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){ if(!g.grid[r][c])throw 'hole'; } if(findRuns(g.grid).length)throw 'runs'; }
// kedi testi
for(let k=0;k<300;k++){ const g=createGame(k%2?hardOf(LEVELS[k%20]):LEVELS[k%20]); for(let n=0;n<4;n++){const ms=listMoves(g); if(g.won||g.lost)break; move(g,ms[0][0],ms[0][1]);} if(g.won||g.lost)continue; const kind=['zipzip','yumak','mirmir'][k%3]; let r,c; do{r=rnd(ROWS);c=rnd(COLS);}while(!isB(g.grid[r][c])); const mv=g.moves; const res=useCat(g,kind,r,c); if(!res)throw 'null'; if(g.moves!==mv)throw 'moves'; chk(g); }
console.log('kediler ok');
const mode=process.argv[2];
for(let i=12;i<20;i++){ const L=LEVELS[i];
 if(mode==='n'){ let line=L.name+': '; for(const d of [-6,-3,0,3,6]){ let w=0,N=50; for(let k=0;k<N;k++){const g=createGame({...L,moves:L.moves+d});while(!g.won&&!g.lost){const m=bot(g);move(g,m[0],m[1]);}if(g.won)w++;} line+=(L.moves+d)+'h:'+Math.round(w/N*100)+'% ';} console.log(line); }
 else { const H=hardOf(L),N=36,dm=[]; for(let k=0;k<N;k++){const g=createGame({...H,hp:9999,goals:[{type:'boss',n:9999}]}); g.boss.max=800; while(!g.won&&!g.lost){const m=bot(g);move(g,m[0],m[1]);} dm.push(9999-g.boss.hp);} dm.sort((a,b)=>a-b); console.log(L.name,H.moves+'h','p25='+dm[9]+' p40='+dm[14]+' p50='+dm[18]); }
}
`);
