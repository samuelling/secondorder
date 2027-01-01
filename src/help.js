// small tools shared by the softsynth years: filter rides, parts of sections, singing, glitch cues, nearest sample
const auto = (S, k, s, b0, b1, a, b) => (S.auto = S.auto || []).push({ k, t0: s.r0 + b0 * (s.bl || 16), t1: s.r0 + b1 * (s.bl || 16), a, b });
const part_ = (s, a, n) => ({ ...s, r0: s.r0 + a * (s.bl || 16), bars: n, C: s.C.slice(a) });
const sing = (K, s, lines, o = {}) => lines.forEach(([bar, words, beats]) => { if (bar >= s.bars) return; const c = s.C[bar], V = K.voice(c, 3, o.ctr || 50, s.up); let t = s.r0 + bar * 16; words.split(' ').forEach((w, i) => { const b = (beats || [4])[i % (beats || [4]).length], lead = V[[1, 2, 1, 0, 2, 1][i % 6]]; K.ev(t, 'say', lead, b * .94, 1, { w: phon(w) }); if (o.harm) { K.ev(t, 'sayh', V[0], b * .94, .8, { w: phon(w) }); K.ev(t, 'sayl', V[2] + 0, b * .94, .8, { w: phon(w) }); } t += b; }); });
const mfx = (S, k, t0, t1, s) => (S.mfx = S.mfx || []).push({ k, t0, t1, s });
const near = L => m => L.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
if (typeof module !== 'undefined') module.exports = { auto, part_, sing, mfx, near };
