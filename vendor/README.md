# vendor/

## scratch-vm.js

- Package: [`scratch-vm`](https://github.com/scratchfoundation/scratch-vm) **5.0.300** (npm `latest`), file `dist/web/scratch-vm.js` (UMD, exposes the global `VirtualMachine`).
- Licence: **AGPL-3.0-only** (full text in `SCRATCH-VM-LICENSE.txt`; copyright Scratch Foundation / MIT Media Lab). Some bundled
  dependencies carry their own permissive licences (MIT/BSD). Because the file is distributed to browsers, the corresponding source is
  the upstream repository tag `v5.0.300` (https://github.com/scratchfoundation/scratch-vm); the modifications made here are listed below.
  The ITMC site code in this repo should be released consistently with AGPL obligations (source of the site + this bundle publicly available).
  "Scratch" is a trademark of the Scratch Foundation (see upstream `TRADEMARK`); this project is not affiliated with it.
- Size: 2.3 MB (about 0.68 MB gzipped; GitHub Pages serves it gzipped). The stock `dist/web` build is 7.1 MB.
- Loaded locally with a normal `<script src="vendor/scratch-vm.js">` - nothing is fetched from a CDN; works from `file://` and GitHub Pages.
  It is used headless (no renderer / audio / storage) by `js/scratch/judge.js`.

### How it was produced (`node tools/make-vendor.js <dir>`)

1. `npm i scratch-vm@5.0.300 terser` in a scratch directory.
2. Take `node_modules/scratch-vm/dist/web/scratch-vm.js`.
3. Replace every base64 string literal over 10 kB with `""` (about 3.3 MB of embedded fonts used only by the SVG renderer, which the headless judge never runs).
4. Minify with `terser -c -m`, drop the source-map comment, prepend a one-line header.

Nothing else is changed. Upgrading: re-run the steps with another version and re-run `tools/judge-test.js` plus the browser check.
