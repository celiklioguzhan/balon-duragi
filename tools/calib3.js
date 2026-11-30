const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={createGame,move,botPick,LEVELS};`);
const ids = process.argv[2].split(',').map(Number), out = [];
for (const i of ids) {
  const L = API.LEVELS[i], N = 40, used = [];
  for (let k = 0; k < N; k++) {
    const g = API.createGame({ ...L, moves: 120 });
    let guard = 0;
    while (!g.won && !g.lost && guard++ < 130) { const m = API.botPick(g); if (!m) break; API.move(g, m[0], m[1]); }
    used.push(g.won ? 120 - g.moves : 999);
  }
  used.sort((a, b) => a - b);
  const raw = JSON.parse(fs.readFileSync(__dirname + '/levels_raw.json'));
  const target = i < 20 ? 0.9 - 0.18 * (i / 19) : raw[i - 20].target;
  out.push({ i, goals: L.goals.map(g => g.type + g.n).join('/'), moves: used[Math.min(N - 1, Math.floor(target * N))] + 2 });
}
console.log(JSON.stringify(out));
