const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={createGame,move,botPick,finale,LEVELS,BOSS_STOPS};`);
const r500 = v => Math.max(500, Math.round(v / 500) * 500);
const res = {};
for (const i of [9, 19, 29, 39, 49, 59]) {
  const L = API.LEVELS[i];
  let hpGuess = L.bossStop.hp;
  const target = 0.55 - 0.1 * ((i - 9) / 50);
  const N = 60;
  for (let pass = 0; pass < 2; pass++) {
    const dmg = [];
    for (let k = 0; k < N; k++) {
      const g = API.createGame({ ...L, goals: [{ type: 'boss', n: 99999 }] });
      g.boss.hp = 99999; g.boss.max = 2 * hpGuess;  // öfke eşiği gerçek cana göre
      g.boss.hp = 99999;
      let guard = 0, start = 99999;
      while (!g.lost && guard++ < 80) { const m = API.botPick(g); if (!m) break; API.move(g, m[0], m[1]); }
      dmg.push(start - g.boss.hp);
    }
    dmg.sort((a, b) => a - b);
    hpGuess = Math.round(dmg[Math.floor((1 - target) * N)] / 10) * 10;
  }
  // yıldız eşikleri: bu canla kazanılan oyunların puanları
  const scores = []; let wins = 0;
  for (let k = 0; k < N; k++) {
    const g = API.createGame({ ...L, goals: [{ type: 'boss', n: hpGuess }] });
    g.boss.hp = hpGuess; g.boss.max = hpGuess;
    let guard = 0;
    while (!g.won && !g.lost && guard++ < 80) { const m = API.botPick(g); if (!m) break; API.move(g, m[0], m[1]); }
    if (g.won) { wins++; API.finale(g); scores.push(g.score); }
  }
  scores.sort((a, b) => a - b);
  const s2 = scores[Math.floor(scores.length * 0.2)] || 10000, med = scores[scores.length >> 1] || 15000;
  res[i] = { hp: hpGuess, win: wins / N, stars: [r500(s2 * 0.4), r500(s2), r500(Math.max(s2 * 1.1, med * 0.95))] };
  console.log(i, JSON.stringify(res[i]));
}
fs.writeFileSync(__dirname + '/calibb.json', JSON.stringify(res));
