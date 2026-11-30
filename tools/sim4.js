const fs=require('fs');const html=fs.readFileSync('index.html','utf8');
const core=html.split('/*CORE-START*/')[1].split('/*CORE-END*/')[0];
eval(core+`
function need(g,t){ if(!t)return 0; for(const go of g.goals){ if(go.left<=0)continue; if(t.kind==='b'&&go.type==='color'&&go.color===t.color)return 1; if(t.kind==='crate'&&go.type==='crate')return 1;} return 0;}
function best(g,smart){ let bestS=-1e9,bm=null; const seen=new Set();
 const crates=[]; if(g.goals.some(x=>x.type==='crate'&&x.left>0))for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)if(g.grid[r][c].kind==='crate')crates.push([r,c]);
 const near=(cells)=>{ if(!crates.length)return 0; let d=99; for(const [y,x] of cells)for(const [cy,cx] of crates)d=Math.min(d,Math.abs(y-cy)+Math.abs(x-cx)); return -d*0.5; };
 for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){ const t=g.grid[r][c]; if(!t||t.kind==='crate')continue; let s=0;
  if(t.kind==='b'){ if(seen.has(r*COLS+c))continue; const grp=groupAt(g.grid,r,c); grp.forEach(([y,x])=>seen.add(y*COLS+x)); if(grp.length<2)continue;
    const cr=new Set(); for(const [y,x] of grp)for(const [dy,dx] of N4){const ny=y+dy,nx=x+dx; if(inB(ny,nx)&&g.grid[ny][nx]&&g.grid[ny][nx].kind==='crate')cr.add(ny*COLS+nx);}
    s=grp.length*need(g,t)+cr.size*10*need(g,{kind:'crate'})+(grp.length>=5?2:0)+grp.length*0.1+near(grp);
  } else { const bc=blastCells(g.grid,r,c); s=bc.reduce((a,[y,x])=>a+need(g,g.grid[y][x])*(g.grid[y][x]&&g.grid[y][x].kind==='crate'?10:1),0)+0.5; }
  if(s>bestS){bestS=s;bm=[r,c];} }
 return bm;}
for(let i=0;i<10;i++){const L=LEVELS[i]; let line=L.name+': ';
 for(const mv of [8,10,12,14,16,18,20,22,24,28]){ const LL={...L,moves:mv}; let w=0,st=0,N=300; for(let k=0;k<N;k++){const g=createGame(LL); while(!g.won&&!g.lost){const m=best(g,1);tap(g,m[0],m[1]);} if(g.won){w++;st+=starsFor(g);}} line+=mv+':'+Math.round(w/N*100)+'%/'+(st/Math.max(1,w)).toFixed(1)+' ';} console.log(line);}
`);
