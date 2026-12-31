// pack(source, params, shell) -> a self-extracting HTML file as bytes.
// Container A ("u16"): UTF-16 with a byte-order mark. A BOM outranks any HTTP charset, so the payload can use
// 63,488 of the 65,536 code units (all but the surrogates): 15.95 bits per 16. Container B ("asc"): plain ASCII, 7 bits per byte.
'use strict';
const { model, encode, DEF } = require('./cm.js');
const run = '(0,eval)(new TextDecoder().decode(o))';
const dec = (P, len, B, next) => {
  const N = P.ctx.length;
  return `for(let M=Math,o=new Uint8Array(${len}),W=new Float64Array(9e3).fill(${P.w0}),T=new Uint16Array(${N}<<${P.bits}).fill(32768),C=new Uint8Array(${N}<<${P.bits}),Q=Float64Array.from(T.slice(-65536),(_,i)=>M.round(M.log((i+1)/(65536-i))*256)),X=[${P.ctx}],H=[...X],S=[...X],I=[...X],K=0x2F0B4C47,i=0,x=0,j=0,w=0,A=0,q=0,c,k,b,h,g,s,p,r,v,U;i<${len}||void ${run};A=A?c-A&&A:c==34|c==96?c:0,w=/\\w|\\$/.test(String.fromCharCode(c))?M.imul(w+c,K):0,o[i++]=q=c){for(k=${N};k--;H[k]=h)for(h=k+A*7+(X[k]>>9)*w|0,b=1;b<10;b++)X[k]>>b-1&1&&(h=M.imul(h+(o[i-b]|0)+1,K)^h>>>15);for(c=1;c<256;c+=c+b){for(;x<2**28;)x=x*${B}+${next};for(g=s=0,k=${N};k--;g+=C[v]>0)I[k]=v=(M.imul(H[k]+c*0x3D4D51CB,K)>>>${32 - P.bits})+(k<<${P.bits}),S[k]=Q[T[v]];for(U=[g,c+64,q+320],h=3;h--;)for(k=${N};k--;)s+=W[U[h]*${N}+k]*S[k];p=65536/(1+M.exp(-s/2**24))|0;p=p<24?24:p>65512?65512:p;r=x%65536;b=r<p?1:0;x=(x-r)/65536*(b?p:65536-p)+r-(b?0:p);for(k=${N};k--;)for(v=S[k]*((b<<16)-p)/${P.lr}|0,h=3;h--;)W[U[h]*${N}+k]+=v;for(k of I)T[k]+=(b*65535-T[k])/(C[k]+1.05)|0,C[k]+=C[k]<${P.lim}}c-=256}`;
};
const esc = (u, n) => u == 0 ? n > 47 && n < 58 ? '\\x00' : '\\0' : u == 13 ? '\\r' : u == 92 ? '\\\\' : u == 96 ? '\\`' : u == 36 && n == 123 ? '\\$' : String.fromCharCode(u);
function check(str, digits) { // digit strings must survive JS and HTML parsing
  return !(/<\/script|<!--|<script/i.test(str));
}
function pack(src, o = {}) {
  const P = { ...DEF, ...o.params }, bytes = Buffer.from(src, 'utf8'), { probs } = model(bytes, P, true);
  const pre = o.pre || '<script>', post = o.post || '</script>', L = 2 ** 28;
  const mk = kind => {
    const B = kind == 'u16' ? 63488 : 128, dig = encode(bytes, probs, B, L);
    const cu = dig.map(d => kind == 'u16' ? d + (d > 55295) * 2048 : d), str = cu.map((u, i) => esc(u, cu[i + 1])).join('');
    const next = kind == 'u16' ? '(v=D.charCodeAt(j++))-(v>55295)*2048' : 'D.charCodeAt(j++)';
    if (!check(str)) throw new Error('payload collides with the parser; nudge a parameter');
    const html = pre + 'D=`' + str + '`;' + (o.wait ? 'setTimeout(_=>{' : '') + dec(P, bytes.length, B, next) + (o.wait ? '})' : '') + post;
    return kind == 'u16' ? Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(html, 'utf16le')]) : Buffer.from(html, 'latin1');
  };
  const a = mk('u16'), b = o.kind == 'u16' ? null : mk('asc');
  return !b || a.length <= b.length && o.kind != 'asc' ? { kind: 'u16', out: a } : { kind: 'asc', out: b };
}
module.exports = { pack };
