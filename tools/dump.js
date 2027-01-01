// dump.js tier idiomIndex seed out.json : compose a song and write it as json
const fs = require('fs'), R = __dirname + '/../src/'; Object.assign(globalThis, require(R + 'gene.js'), require(R + 'kit.js'), require(R + 'synth.js')); try { Object.assign(globalThis, require(R + 'idioms-400k.js')); Object.assign(globalThis, require(R + 'idioms-4m.js'), require(R + 'sound-4m.js')); } catch (e) {}
const T = { 40: ['idioms-40k.js', 'I40'], 400: ['idioms-400k.js', 'I400'], 4000: ['idioms-4m.js', 'I4M'], 40000: ['idioms-40m.js', 'I40M'] };
const load = t => require(R + T[t][0])[T[t][1]];
module.exports = { load, compose: (t, i, seed, over) => { const sp = load(t)[i]; return sp.write(kit(seed, sp, over)); } };
if (require.main === module) { const [, , t, i, s, o] = process.argv; const S = module.exports.compose(+t, +i, parseInt(s, 16)); fs.writeFileSync(o, JSON.stringify({ ...S, g: 0, TH: 0, secs: S.secs.map(x => ({ ...x, C: 0 })) })); }
