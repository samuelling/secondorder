// SECOND ORDER, 4K. One seed -> gene -> twelve effects and an endless set, in 4,096 bytes.
document.body.innerHTML = '<canvas id=c width=320 height=200 style="position:fixed;top:0;left:0;width:100%;height:100%;object-fit:contain;image-rendering:pixelated;background:#000">';
r = 44100; T0 = 1e9; nb = 0; ac = 0; SEED = parseInt(location.hash.slice(1), 16) || Date.now() * 9 | 0;
({ sin: S, exp: E } = Math);
SC = [0, 2, 3, 5, 7, 8, 10];
FL = 'PTMOo?o0To?ooOTP';
//AUDIO
G = c.getContext('webgl'); x2 = document.createElement('canvas'); x2.width = 2048; x2.height = 32; x2 = x2.getContext('2d');
PG = G.createProgram();
['attribute vec4 a;void main(){gl_Position=a;}', `SHADER`].map((s, i) => { G.shaderSource(i = G.createShader(35633 - i), s); G.compileShader(i); G.attachShader(PG, i) });
G.linkProgram(PG); G.useProgram(PG);
G.bindBuffer(34962, G.createBuffer()); G.bufferData(34962, new Int8Array([-9, 9, 0, -9, 9, 9]), 35044); G.enableVertexAttribArray(0); G.vertexAttribPointer(0, 2, 5120, 0, 0, 0);
U = (n, ...a) => G.uniform4f(G.getUniformLocation(PG, n), ...a);
song = _ => {
  let s = SEED >>> 0, h = s.toString(16).toUpperCase(), R = _ => (s = (s * 69069 + 1) % 2 ** 32) / 2 ** 32, P = a => a[R() * a.length | 0],
    W = _ => (P('neo hyp cry vec dra syn par ast vox zen qua lum'.split(' ')) + P('tron dyne xis lux gon tek rax ion plex nova tix ria'.split(' '))).toUpperCase(), i, L = '0526 0565 0536 0356 0653 0654 0263 0253 0035 0362 5602 3625 5604 2605 2056 0256'.split(' ');
  R(); R(); R();
  key = R() * 12 | 0; st = r * 15 / (118 + R() * 30) | 0;
  A = L[i = R() * 16 | 0]; B = L[(i + 1 + R() * 15 | 0) % 16];
  L = [18761, 5193, 5269, 21649, 6489, 17741, 5441, 21065]; ma = P(L); mb = P(L); 
  ST = P([0, 2, 4]); CT = [...Array(32)].map(_ => P([-2, -1, -1, 1, 1, 2]));
  L = W(); i = W(); U('v', R() * 6, .3 + R(), 0, 0); od = R() * 12 | 0; kp = P([4369, 4369, 1089, 1153]);
  x2.clearRect(0, 0, 2048, 32); x2.font = 'bold 28px monospace'; x2.fillText(ac ? L + '     BY ' + i + ' * SECOND ORDER IN 4096 BYTES * SEED ' + h + ' * GREETINGS TO ' + W() + ' ' + W() + ' ' + W() : 'CLICK     TO START SECOND ORDER', 0, 24);
  G.texImage2D(3553, 0, 6408, 6408, 5121, x2.canvas); G.texParameteri(3553, 10241, 9729);
};
G.bindTexture(3553, G.createTexture()); song();
onclick = _ => { ac ? (SEED = SEED * 48271 + 11 | 0, cp.disconnect()) : ac = new AudioContext; (cp = ac.createDynamicsCompressor()).connect(ac.destination); nb = 0; T0 = ac.currentTime + .4; song() };
setInterval(_ => {
  for (; ac && T0 + nb * 16 * st / r < ac.currentTime + 2;) {
    let b = ac.createBuffer(2, 40 * st, r), q = ac.createBufferSource(); X = b.getChannelData(0); Y = b.getChannelData(1);
    bar(nb); q.buffer = b; q.connect(cp); q.start(T0 + nb * 16 * st / r);
    if (++nb > 63) nb = 0, T0 += 1024 * st / r, SEED = SEED * 48271 + 11 | 0, song()
  }
}, 99);
(F = _ => {
  requestAnimationFrame(F);
  let t = ac ? ac.currentTime - T0 : performance.now() / 1e3, b = t * r / st / 4, q = b >> 4;
  U('u', t, ac && E(-b % 1 * 4) + 3 * E(-b / 2 % 8), ac ? (q * 5 + od) % 12 : 2.5, ac ? t : 1);
  G.drawArrays(4, 0, 3)
})();
