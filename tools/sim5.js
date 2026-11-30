const fs=require('fs');const html=fs.readFileSync('index.html','utf8');
const core=html.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
eval(core+`
function need(g,t){ if(!t)return 0; for(const go of g.goals){ if(go.left<=0)continue; if(t.kind==='b'&&go.type==='color'&&go.color===t.color)return 1; if(t.kind==='crate'&&go.type==='crate')return 1;} return 0;}
function best(g,smart){ let bestS=-1,bm=null; const seen=new Set();
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){ const t=g.grid[r][c]; if(!t||t.kind==='crate')continue; let s=0;
  if(t.kind==='b'){ if(seen.has(r*COLS+c))continue; const grp=groupAt(g.grid,r,c); grp.forEach(([y,x])=>seen.add(y*COLS+x)); if(grp.length<2)continue;
    const cr=new Set(); for(const [y,x] of grp)for(const [dy,dx] of N4){const ny=y+dy,nx=x+dx; if(inB(ny,nx)&&g.grid[ny][nx]&&g.grid[ny][nx].kind==='crate')cr.add(ny*COLS+nx);}
    s=grp.length*need(g,t)+[...cr].length*10*need(g,{kind:'crate'})+ (smart?(grp.length>=5?3:0)+grp.length*0.2:Math.random());
  } else { s=blastCells(g.grid,r,c).reduce((a,[y,x])=>a+need(g,g.grid[y][x])*(g.grid[y][x]&&g.grid[y][x].kind==='crate'?10:1),0)+0.5; }
  if(s>bestS){bestS=s;bm=[r,c];} }
 return bm;}



for(let k=0;k<50;k++){ const L={...LEVELS[3],moves:60}; const g=createGame(L); const log=[];
while(!g.won&&!g.lost){const m=best(g,1); const t=g.grid[m[0]][m[1]]; const r=tap(g,m[0],m[1]); log.push(m+t.kind+r.popped.length+'/'+g.goals[0].left);}
if(g.lost){console.log(log.slice(-6).join(' ')); console.log(g.grid.map(r=>r.map(t=>t?(t.kind==='crate'?'#':t.kind==='b'?t.color:'S'):'.').join('')).join('|')); break;}}
`);
