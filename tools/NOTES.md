# Working notes

- Set up: `npm install` for the build, `pip install -r tools/requirements.txt` for everything in this folder. The browser tools look for Chrome themselves; set `CHROME=/path/to/it` if they miss. They expect the page at http://127.0.0.1:8123/secondorder/, which is what `npm start` serves (`SO_URL` points them elsewhere).
- The builders leave the minified, unpacked programs in `build/` (git-ignored). Tune the packer on one: `node tools/tune.js build/40k-min.js 10 src/40k/params.json`. Screenshots and scratch sound files go to the system's temporary folder.
- 4K: `node src/4k/build.js` -> t/4k.html (UTF-16 + zlib stream read back by DecompressionStream; stream length must be even). Test: `python3 tools/test-4k.py`.
- 40K: `node src/40k/build.js` -> t/40k.html (own context-mixing packer, tools/pack.js). Frames without a browser: `node tools/fb.js "demon:4,city:3" out.png`.
- Audio: `node tools/render.js <40|400|4000|40000> <idiom index> <seed> out.wav`, `tools/survey.js`, `tools/stems.js`, `tools/harm.js`, `python3 tools/an.py file.wav`.
- Twelve effects, same order everywhere: 0 stars 1 plasma 2 tunnel 3 zoom 4 ships 5 land 6 solid 7 blobs 8 lens 9 demon 10 city 11 dots.
- 4K scene number z is that same index. 4K globals the site may read: Z seed, Q start time, V AudioContext, k scene offset, J next bar, U(name,...) uniforms, M samples per row.
- Next seed in the set, at every size: (seed * 48271 + 11) >>> 0.
- Tier <-> page messages: {so:'start',seed,idiom}|{so:'next'}|{so:'scene',c}|{so:'visible',v}|{so:'mute',v}|{so:'pause',v}; tiers post {so:1,tier,seed,title,label,pos,rows,bpm,part,c,hold,playing}.
- Budget rule: 4K and 40K are file size. 400K, 4M, 40M: file plus everything it builds and keeps (samples, textures, meshes, tables, simulation state). Frames in flight do not count.
- Big sizes: `node src/gl/build.js <400k|4m|40m> [dev]` -> t/<tier>.html (packed) or t/dev-<tier>.html (readable, git-ignored, used by the tools below).
- Frames of any scene: `python3 tools/sheet.py 4m "demon:4,belt:5" out.png --size 640x360 --cols 2 --seed DECADE`; sketch a shader: `tools/try.py`.
- Really play one in headless Chrome: `python3 tools/play.py "40m.html#DECADE" 20 out.png`. Walk the page: `python3 tools/test-site.py`.
- Contact sheet pictures: `python3 tools/shots60.py [tier]`. Page data: `node src/site/build.js` (KEPT in there is copied from the demos' own meters; update it when samples, textures or grids change).
- Each size picks its idiom from its own random stream: 40K sub(seed,77), 400K sub(seed,405), 4M sub(seed,403), 40M sub(seed,416) (SALT in src/gl/build.js and src/site/score.js must agree).
- The page owns the AudioContext (window.soAC) and makes a fresh one during the click that changes size.
