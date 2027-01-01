const fs = require('fs'), { execFileSync } = require('child_process'), zlib = require('zlib'), D = __dirname + '/';
const { minify } = require('terser');
const OUT = __dirname + '/../../build/'; fs.mkdirSync(OUT, { recursive: true }); // what the packer was given, for reading and tuning
const glsl = s => s.replace(/\/\/.*$/gm, '').replace(/^(#.*)$/gm, '\n$1\n').split('\n').map(l => /^\s*#/.test(l) ? '\n' + l.trim() + '\n' : l.trim()).join(' ').replace(/ *\n+ */g, '\n').replace(/([^#\n]*)/g, l => /^#/.test(l) ? l : l.replace(/\s*([{}()\[\];,=+\-*\/<>?:&|!])\s*/g, '$1').replace(/\s+/g, ' ')).trim();
(async () => {
  const sh = glsl(fs.readFileSync(D + 'shader.glsl', 'utf8'));
  let js = fs.readFileSync(D + 'main.js', 'utf8').replace('//AUDIO', () => fs.readFileSync(D + 'audio.js', 'utf8')).replace('SHADER', () => sh);
  fs.writeFileSync(OUT + '4k-plain.js', js);
  // undeclared globals keep their names, so give them one-letter ones; the site reads Z (seed), Q (start), V (audio), k (first effect), J (next bar)
  const G = { SEED: 'Z', T0: 'Q', nb: 'J', ac: 'V', CT: 'C', ST: 'D', SC: 'H', PG: 'I', cp: 'K', st: 'M', key: 'O', bar: 'g', song: 'e', x2: 'y', od: 'k', ma: 'l', mb: 'v', kp: '$', FL: '"PTMOo?o0To?ooOTP"' };
  js = js.replace(/^FL = .*$/m, '').replace(/\b(SEED|T0|nb|ac|CT|ST|SC|PG|cp|st|key|bar|song|x2|od|ma|mb|kp|FL)\b/g, (_, k) => G[k]);
  const m = await minify(js, { module: false, ecma: 2020, compress: { passes: 4, unsafe: true, unsafe_math: false, unsafe_arrows: true, booleans_as_integers: true, toplevel: true, pure_getters: true }, mangle: { toplevel: true }, format: { quote_style: 3 } });
  let src = m.code; fs.writeFileSync(OUT + '4k-min.js', src);
  const { pack } = require('../../tools/packz.js'); const out = await pack(src);
  fs.writeFileSync(D + '../../t/4k.html', out); console.log('min', src.length, 'glsl', sh.length, 'file', out.length, '/ 4096');
})();
