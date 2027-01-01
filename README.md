# Second Order

One seed, five demos, each with ten times the room of the one before: 4 KB (1995), 40 KB (1997), 400 KB (2003), 4 MB (2012), 40 MB (2026).
Nothing is recorded, drawn or downloaded. The sequel to [Orders of Magnitude](https://linglab.org/demovoyager/magnitude/).

Live at https://linglab.org/secondorder/

- `t/` the five sizes, each a single self-contained file
- `src/gene.js`, `src/kit.js` the seed's shared facts and the composing tools; `src/idioms-*.js` the styles of each size
- `src/4k/`, `src/40k/` the two small ones; `src/gl/` the three large ones (WebGL2 runtime, scenes, boot screens, shell)
- `src/synth.js`, `src/drums.js`, `src/sound-*.js` the software synthesizer and its instruments
- `tools/` packer, offline renderers, audio analysis, contact sheets and tests; `tools/NOTES.md` has the commands
- `index.html`, `site/`, `shots/` the page around them

## Build

You need [Node](https://nodejs.org) 18 or newer.

```
npm install
npm run build
npm start
```

`npm run build` makes the five files in `t/` and the page's data from `src/`, in about 20 seconds. They should come out byte for byte the same as the ones here. To build one size, use `npm run build:4k` (or `40k`, `400k`, `4m`, `40m`); `npm run build:site` redoes the page's data. `npm start` serves the page at http://127.0.0.1:8123/secondorder/.

The tests, pictures and audio measurements in `tools/` also need Python 3 and Chrome: `pip install -r tools/requirements.txt`, then see `tools/NOTES.md`.

## License

Free to use, change and share, but not for money: PolyForm Noncommercial 1.0.0, in `LICENSE`. Nobody may sell Second Order, or anything built from its code, without Sam's permission; ask at [megazine.org/contact](https://megazine.org/contact/).
