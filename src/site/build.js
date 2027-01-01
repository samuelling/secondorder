// builds site/score.js (composers only) and site/data.js (measured sizes, and how each file divides)
const fs = require('fs'), D = __dirname + '/../', { minify } = require('/home/claude/work/node_modules/terser'), { pack } = require('../../tools/pack.js'), rd = f => fs.readFileSync(D + f, 'utf8').replace(/^if \(typeof module.*$/m, '');
// measured by the demos' own meters (tools/play.py prints them)
const KEPT = { '400k': { snd: 187866, tex: 98303, geo: 77928 }, '4m': { snd: 2414916, tex: 1572864 }, '40m': { snd: 31934340, tex: 6750208, sim: 2875392 } };
const mini = async s => (await minify(s, { ecma: 2020, compress: { passes: 2, unsafe_arrows: true }, mangle: true, toplevel: true })).code;
(async () => {
  const wrap = (f, n) => `const ${n}=(()=>{${rd(f)}\nreturn ${n}})();`; // each size keeps its private helpers to itself
  const synth = rd('synth.js'), ph = synth.slice(synth.indexOf('const SAYS')); const js = '(()=>{' + rd('gene.js') + rd('kit.js') + rd('help.js') + ph + wrap('idioms-40k.js', 'I40') + wrap('idioms-400k.js', 'I400') + wrap('idioms-4m.js', 'I4M') + wrap('idioms-40m.js', 'I40M') + rd('site/score.js') + '})()';
  const m = await mini(js); fs.writeFileSync(D + '../site/score.js', m); console.log('score.js', m.length);
  const sz = f => fs.statSync(D + '../t/' + f + '.html').size, out = {}; const P = async (fs_) => pack(await mini('(()=>{' + fs_.map(rd).join('\n') + '\nwindow.x=[' + { '40k': 'I40,engine40,bank40,kit', '400k': 'I400,M400,engine,room,kit', '4m': 'I4M,M4M,engine,room,kit', '40m': 'I40M,M40M,engine,room,kit' }[cur] + ']})()'), { params: {}, kind: 'u16', pre: '', wait: 1 }).out.length; let cur;
  const bands = { '40k': ['gene.js', 'kit.js', 'idioms-40k.js', 'eng40.js'], '400k': ['gene.js', 'kit.js', 'help.js', 'idioms-400k.js', 'synth.js', 'drums.js', 'sound-400k.js'], '4m': ['gene.js', 'kit.js', 'help.js', 'idioms-4m.js', 'synth.js', 'drums.js', 'sound-4m.js'], '40m': ['gene.js', 'kit.js', 'help.js', 'idioms-40m.js', 'synth.js', 'drums.js', 'sound-40m.js'] };
  for (const t of ['4k', '40k', '400k', '4m', '40m']) { cur = t; out[t] = { file: sz(t), music: t == '4k' ? null : await P(bands[t]) }; } fs.writeFileSync(D + '../site/data.js', 'window.SIZES=' + JSON.stringify(out) + ';window.KEPT=' + JSON.stringify(KEPT)); console.log(JSON.stringify(out));
})().catch(e => console.log(String(e.stack).slice(0, 600), e.line, e.col));
