// Her durağı büyük hamleyle oynatır, kazanmak için harcanan hamlelerden hedef kazanma oranına göre hamle seçer.
const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={createGame,move,botPick,starsFor};`);

const all = JSON.parse(fs.readFileSync(__dirname + '/levels_raw.json'));
const [part, parts] = process.argv.slice(2).map(Number);
const out = [];
all.forEach((L, idx) => {
  if (process.argv[4] ? !process.argv[4].split(',').map(Number).includes(idx) : idx % parts !== part) return;
  const N = 60, used = [];
  for (let k = 0; k < N; k++) {
    const g = API.createGame({ ...L, moves: 120 });
    let guard = 0;
    while (!g.won && !g.lost && guard++ < 130) { const m = API.botPick(g); if (!m) break; API.move(g, m[0], m[1]); }
    used.push(g.won ? 120 - g.moves : 999);
  }
  used.sort((a, b) => a - b);
  const q = used[Math.min(N - 1, Math.floor(L.target * N))];
  out.push({ idx, name: L.name, moves: q + 3, median: used[N >> 1], fails: used.filter(x => x === 999).length });
});
fs.writeFileSync(__dirname + '/calib_' + part + '.json', JSON.stringify(out));
console.log('part', part, 'done');
