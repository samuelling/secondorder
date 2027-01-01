# Working notes

- Work dir has node deps in /home/claude/work (roadroller, terser, @gfx/zopfli). Headless Chrome: /usr/bin/google-chrome via playwright.
- 4K: `node src/4k/build.js` -> t/4k.html (UTF-16 + zlib stream read back by DecompressionStream; stream length must be even). Test: `python3 tools/test-4k.py`.
- 40K: `node src/40k/build.js` -> t/40k.html (own context-mixing packer, tools/pack.js). Frames without a browser: `node tools/fb.js "demon:4,city:3" out.png`.
- Audio: `node tools/render.js <40|400|4000|40000> <idiom index> <seed> out.wav`, `tools/survey.js`, `tools/stems.js`, `tools/harm.js`, `python3 tools/an.py file.wav`.
- Twelve effects, same order everywhere: 0 stars 1 plasma 2 tunnel 3 zoom 4 ships 5 land 6 solid 7 blobs 8 lens 9 demon 10 city 11 dots.
- 4K scene number z is that same index. 4K globals the site may read: Z seed, Q start time, V AudioContext, k scene offset, J next bar, U(name,...) uniforms, M samples per row.
- Next seed in the set, at every size: (seed * 48271 + 11) >>> 0.
- Tier <-> page messages: {so:'start',seed,idiom}|{so:'next'}|{so:'scene',c}|{so:'visible',v}|{so:'mute',v}|{so:'pause',v}; tiers post {so:1,tier,seed,title,label,pos,rows,bpm,part,c,hold,playing}.
- Budget rule: 4K and 40K are file size. 400K, 4M, 40M: file plus everything it builds and keeps (samples, textures, meshes, tables, simulation state). Frames in flight do not count.
