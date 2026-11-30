const fs = require('fs');
eval(fs.readFileSync(__dirname + '/core.js', 'utf8') + `;globalThis.API={simulate,LEVELS};`);
const [part, parts] = process.argv.slice(2).map(Number);
const out = [];
API.LEVELS.forEach((L, i) => {
  if (i % parts !== part) return;
  const r = API.simulate({ ...L, stars: null }, 24);
  const s = r.scores.sort((a, b) => a - b), q = p => s[Math.min(s.length - 1, Math.floor(p * s.length))] || 0;
  out.push({ i, win: r.win, n: s.length, q20: q(0.2), q40: q(0.4), q65: q(0.65), med: q(0.5) });
});
fs.writeFileSync(__dirname + '/calibs_' + part + '.json', JSON.stringify(out));
console.log('part', part, 'done');
