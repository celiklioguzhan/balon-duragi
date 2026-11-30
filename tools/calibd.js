const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={createGame,move,botPick,hardOf,LEVELS};`);
const [part, parts] = process.argv.slice(2).map(Number);
const out = [];
for (let i = 0; i < 60; i++) {
  if (i % parts !== part) continue;
  const H = API.hardOf(API.LEVELS[i]);
  const N = 24, dmg = [];
  for (let k = 0; k < N; k++) {
    const g = API.createGame({ ...H, hp: 9999, goals: [{ type: 'boss', n: 9999 }] });
    g.boss.max = 2 * 400;      // öfke eşiği yaklaşık gerçek can ölçeğinde
    let guard = 0;
    while (!g.won && !g.lost && guard++ < 80) { const m = API.botPick(g); if (!m) break; API.move(g, m[0], m[1]); }
    dmg.push(9999 - g.boss.hp);
  }
  dmg.sort((a, b) => a - b);
  const target = 0.6 - 0.2 * (i / 59);
  out.push({ i, moves: H.moves, hp: Math.round(dmg[Math.floor((1 - target) * N)] / 5) * 5, med: dmg[N >> 1] });
}
fs.writeFileSync(__dirname + '/calibd_' + part + '.json', JSON.stringify(out));
console.log('doom part', part, 'done');
