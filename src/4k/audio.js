// ---- music: sixteen 4-bar sections, rendered one bar at a time just before they are heard ----
// one voice does everything: oscillator -> resonant low-pass -> decay -> pan
N = (o, n, l, v, w, d, a, b, q, p, e, u) => { // row, semitone, seconds, volume, wave, decay, cutoff, cutoff envelope, damping, pan, pitch envelope, attack
  for (let i = 0, y = 0, z = 0, h = 0, k, t, x, f = 55 * 2 ** (n / 12) / r; (t = i / r) < l;) {
    h += f * (1 + e * E(-t * 35) + S(t * 35) * .006 * (t > .2));
    x = [_ => Math.random() * 2 - 1, _ => h % 1 + h * 1.008 % 1 - 1, _ => (h % 1 < (x = .5 + .4 * S(t * 3))) - x, _ => S(h * 6.283)][w]();
    k = a + b * E(-t * 9);
    y += k * (z += k * (x - y - q * z));
    x = y * v * E(-t * d) * Math.min(1, t * u, (l - t) * 99);
    k = o * st + i++ | 0;
    X[k] += x * (1 - p); Y[k] += x * (1 + p)
  }
};
bar = b => {
  let s = b >> 2, m = FL.charCodeAt(s), i, j, n, d,
    up = key + (s > 8) * 2, pr = s == 5 | s == 11 ? B : A, ch = +pr[b & 3], T = n => SC[(n + 28) % 7] + 12 * ((n + 28) / 7 | 0) - 48 + up;
  for (d = ch + ST, i = 0; i < 16; i++) {
    let mk = b & 1 ? mb : ma, on = mk >> i & 1, fill = b % 4 > 2 & i > 11;
    if (on) { i && (d += CT[i + b % 2 * 16]); i & 3 || (d -= d - ch & 1) }
    m & 1 && (kp >> i & 1 | fill & i > 13) && N(i, -3, .3, .8, 3, 11, 1, 0, 1, 0, 9, 999);
    m & 2 && (i % 8 == 4 | fill & i % 2) && (N(i, 20, .3, .4, 0, 14, .9, .4, .5, .1, 0, 999), N(i, 21, .2, .5, 3, 16, 1, 0, 1, 0, 1, 999));
    s == 8 && b & 2 && N(i, 20, .1, i / 50 + (b & 1) * .25, 0, 20, .3 + i / 40, .3, .6, 0, 0, 999);
    m & 5 && i + b % 4 < 1 && N(0, 0, 2, .3, 0, 3, 1.2, 0, .5, .3, 0, 999);
    m & 4 && N(i, 0, .2, i % 4 == 2 ? .18 : .07, 0, i % 4 == 2 ? 18 : 60, 1.3, 0, .5, -.3, 0, 999);
    m & 8 && (mb >> i & 1 | i % 8 == 0) && N(i, T(ch) + (i % 4 == 2) * 12 - 12, .28, .34, 1, 4, .03, .35, .3, 0, 0, 999);
    m & 64 && N(i, T(ch + [0, 2, 4, 7, 9, 7, 4, 2][i % 8]) + 24, .22, .2, 2, 11, .1 + .2 * (s & 1), .5, .4, i & 1 ? .6 : -.6, 0, 999);
    m & 16 && i < 1 && [0, 2, 4, 6].map(j => N(0, T(ch + j) + 12, 16 * st / r + .4, .08, 1, .3, .12 + (s == 8) * (b & 3) * .12, 0, .8, j / 3 - 1, 0, 3));
    m & 32 && on && [0, 3, 6].map(j => [0, 2].map(n => (n < 1 | s == 6 | s > 9) && N(i + j, T(d + 7 + n) + 12, .34, .3 / (1 + j / 2) / (1 + n / 3), 2, 3, .25, .5, .4, j ? j / 4 - 1.1 : 0, 0, 99)));
  }
};
