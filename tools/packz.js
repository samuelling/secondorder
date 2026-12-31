// Container for the smallest tier: zopfli stream inside a UTF-16 string. The browser's own DecompressionStream unpacks it, so the
// loader is ~180 characters. Lone surrogates cannot survive decoding, so each gets a dummy partner that the loader strips.
'use strict';
const zopfli = require('/home/claude/work/node_modules/@gfx/zopfli');
const z = (b, o) => new Promise((ok, no) => zopfli.zlib(b, o, (e, r) => e ? no(e) : ok(Buffer.from(r))));
async function pack(src, pre = '<body><script>') {
  let best; // the stream must have an even length (it is read back as 16-bit units, and trailing padding is an error)
  for (const tail of ['', ';', ' ', ' ;', '\n', ';;', '  ', ';\n']) for (const it of [15, 60, 250]) for (const sp of [0, 1]) {
    const r = await z(Buffer.from(src + tail, 'utf8'), { numiterations: it, blocksplitting: !!sp }); if (!(r.length & 1) && (!best || r.length < best.length)) best = r; }
  const u = []; for (let i = 0; i < best.length; i += 2) u.push(best[i] | best[i + 1] << 8);
  let H = 0xD800, L = 0xDC00; while (u.includes(H)) H++; while (u.includes(L)) L++;
  const o = []; let extra = 0;
  for (let i = 0; i < u.length; i++) {
    const c = u[i];
    if (c >= 0xD800 && c < 0xDC00) { if (u[i + 1] >= 0xDC00 && u[i + 1] < 0xE000) { o.push(c, u[++i]); } else { o.push(c, L); extra++; } }
    else if (c >= 0xDC00 && c < 0xE000) { o.push(H, c); extra++; }
    else if (c == 0) { o.push(92, u[i + 1] > 47 && u[i + 1] < 58 ? 120 : 48); if (o[o.length - 1] == 120) o.push(48, 48); extra++; } else if (c == 13) { o.push(92, 114); extra++; } else if (c == 92 || c == 96) { o.push(92, c); extra++; }
    else o.push(c);
  }
  const body = String.fromCharCode(...o), pair = String.fromCharCode(H, L);
  const html = pre + 'new Response(new Blob([Uint16Array.from(`' + body + '`.replace(/[' + pair + ']/g,""),c=>c.charCodeAt())]).stream().pipeThrough(new DecompressionStream("deflate"))).text().then(eval)</script>';
  return Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(html, 'utf16le')]);
}
module.exports = { pack };
