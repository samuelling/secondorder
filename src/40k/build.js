const fs = require('fs'), D = __dirname + '/../', { minify } = require('terser'), { pack } = require('../../tools/pack.js');
const OUT = __dirname + '/../../build/'; fs.mkdirSync(OUT, { recursive: true }); // what the packer was given, for reading and tuning
const tuned = fs.existsSync(__dirname + '/params.json') ? JSON.parse(fs.readFileSync(__dirname + '/params.json')) : {};
(async () => {
  const strip = f => fs.readFileSync(D + f, 'utf8').replace(/^if \(typeof module.*$/m, ''); const files = ['gene.js', 'kit.js', 'idioms-40k.js', 'eng40.js', '40k/core.js', '40k/three.js', '40k/parts.js', '40k/shell.js'];
  const src = '(()=>{' + files.map(strip).join('\n') + '})()'; const css = 'html,body{margin:0;height:100%;background:#000;overflow:hidden}canvas{width:100%;height:100%;object-fit:contain;image-rendering:pixelated;display:block;touch-action:manipulation;cursor:pointer}';
  const boot = `document.title='SECOND ORDER 40K';document.head.innerHTML+='<meta name=viewport content="width=device-width"><style>${css}</style>';document.body.innerHTML='<canvas id=c width=320 height=200></canvas>';`;
  const m = await minify(boot + src, { ecma: 2020, compress: { passes: 3, unsafe_arrows: true, booleans_as_integers: false, pure_getters: true }, mangle: true, format: { quote_style: 3 } });
  fs.writeFileSync(OUT + '40k-min.js', m.code); fs.writeFileSync(OUT + '40k-plain.html', '<!doctype html><meta charset=utf8><body><script>' + boot + src.replace(/<\/script/g, '<\\/script') + '</script>');
  const r = pack(m.code, { params: tuned, kind: 'u16', pre: '<body style="background:#000;color:#aaa;font:14px monospace">DEPACKING...<script>', wait: 1 }); fs.writeFileSync(D + '../t/40k.html', r.out); console.log('min', m.code.length, 'file', r.out.length, '/ 40960  (' + (r.out.length / 409.6).toFixed(1) + '%)');
})().catch(e => { process.exitCode = 1; console.log(String(e.message).slice(0, 300), e.line, e.col); });
