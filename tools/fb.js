// fb.js "part,part:t;..." out.png : run 40K parts in Node and tile their frames (no browser needed)
const fs = require('fs'), { execFileSync } = require('child_process'); const D = __dirname + '/../src/';
const src = ['gene.js', 'kit.js', '40k/core.js', '40k/three.js', '40k/parts.js'].filter(f => fs.existsSync(D + f)).map(f => fs.readFileSync(D + f, 'utf8').replace(/^if \(typeof module.*$/m, '')).join('\n');
(0, eval)(src + '\n;globalThis.__={setSG:x=>SG=x,px,C8,PARTS,gene,sub,cls,W,H,LG};'); const { px, C8, PARTS, gene, sub } = __;
const [, , list, out, seed = '1A2B3C4D', cols = '4'] = process.argv, sd = parseInt(seed, 16), frames = [];
const names = list == 'all' ? Object.keys(PARTS) : list.split(',');
try { const { compose } = require('./dump.js'); globalThis.__S = compose(40, 0, sd); __.setSG(__S); } catch (e) { console.log(String(e).slice(0, 200)); }
for (const it of names) { const [n, ts] = it.split(':'); for (const t of (ts || '4').split('/')) { __.cls(); const T0 = Date.now(); let f; try { f = PARTS[n].f(sub(sd, 5), gene(sd)); const T1 = Date.now(); const tt = +t, warm = 40; let ms = 0; for (let i = warm; i >= 0; i--) { const q = tt - i / 40; if (q < 0) continue; const b = q * 2.2, s = Date.now(); f(q, b, { k: Math.exp(-(b % 1) * 4), s: Math.exp(-((b + 1) % 2) * 4), e: .8, d: 8, n: .5, bar: b / 4 }); ms = i < 20 ? ms + Date.now() - s : ms; } console.log(n.padEnd(10), 't=' + t, 'init', T1 - T0 + 'ms', 'frame', (ms / 20).toFixed(1) + 'ms'); } catch (e) { console.log(n, 'ERR', e.stack.split('\n').slice(0, 3).join(' | ').slice(0, 300)); } frames.push([n + ':' + t, Buffer.from(C8.buffer.slice(0))]); } }
const T = require('os').tmpdir() + '/so-frames', py = JSON.stringify(T.replace(/\\/g, '/')); fs.writeFileSync(T + '.bin', Buffer.concat(frames.map(f => f[1]))); fs.writeFileSync(T + '.json', JSON.stringify(frames.map(f => f[0])));
execFileSync('python3', ['-c', `
import json; from PIL import Image, ImageDraw
n=json.load(open(${py}+'.json')); b=open(${py}+'.bin','rb').read(); c=${cols}; s=${cols}<=3 and 2 or 1.5; w,h=int(320*s),int(200*s); r=(len(n)+c-1)//c; im=Image.new('RGB',(c*w,r*h)); d=ImageDraw.Draw(im)
for i,k in enumerate(n):
    f=Image.frombytes('RGBA',(320,200),b[i*256000:(i+1)*256000]).convert('RGB').resize((w,h),0); im.paste(f,((i%c)*w,(i//c)*h)); d.text(((i%c)*w+4,(i//c)*h+2),k,fill=(255,255,0))
im.save('${out}')`]);
