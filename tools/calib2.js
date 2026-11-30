// Bütün durakların hamlelerini yeniden ölçer: hedef kazanma oranına göre.
const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={createGame,move,botPick,LEVELS};`);
const raw = JSON.parse(fs.readFileSync(__dirname + '/levels_raw.json'));
const [part, parts] = process.argv.slice(2).map(Number);
const out = [];
API.LEVELS.forEach((L, i) => {
  if (i % parts !== part) return;
  const target = i < 20 ? 0.9 - 0.18 * (i / 19) : raw[i - 20].target;
  const N = 40, used = [];
  for (let k = 0; k < N; k++) {
    const g = API.createGame({ ...L, moves: 120 });
    let guard = 0;
    while (!g.won && !g.lost && guard++ < 130) { const m = API.botPick(g); if (!m) break; API.move(g, m[0], m[1]); }
    used.push(g.won ? 120 - g.moves : 999);
  }
  used.sort((a, b) => a - b);
  out.push({ i, moves: used[Math.min(N - 1, Math.floor(target * N))] + 2, old: L.moves, med: used[N >> 1], fails: used.filter(x => x === 999).length });
});
fs.writeFileSync(__dirname + '/calib2_' + part + '.json', JSON.stringify(out));
console.log('part', part, 'done');
