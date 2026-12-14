'use strict';
/**
 * Rebuilds vendor/scratch-vm.js (dev tool, not loaded by the site).
 *   npm i scratch-vm@5.0.300 terser          (in any scratch dir)
 *   node tools/make-vendor.js <dir-with-node_modules>
 * Steps: take scratch-vm/dist/web/scratch-vm.js -> blank out the embedded base64 font blobs (>10 kB string literals,
 * ~4.7 MB, only used by the SVG renderer which the headless judge never runs) -> minify with terser -> prepend a header.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const dir = path.resolve(process.argv[2] || '.');
const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'node_modules/scratch-vm/package.json'), 'utf8'));
let src = fs.readFileSync(path.join(dir, 'node_modules/scratch-vm/dist/web/scratch-vm.js'), 'utf8');
let stripped = 0;
src = src.replace(/(["'])[A-Za-z0-9+\/=]{10000,}\1/g, (m) => { stripped += m.length; return '""'; });
const tmp = path.join(dir, 'scratch-vm.stripped.js');
fs.writeFileSync(tmp, src.replace(/\/\/# sourceMappingURL=.*$/mg, ''));
execFileSync(path.join(dir, 'node_modules/.bin/terser'), [tmp, '-c', '-m', '--comments', 'false', '-o', tmp + '.min.js'], { stdio: 'inherit' });
const header = `/*! scratch-vm ${pkg.version} (browser bundle; embedded font blobs removed; minified with terser) - Copyright (c) Scratch Foundation / MIT Media Lab - ${pkg.license}. Source: https://github.com/scratchfoundation/scratch-vm/tree/v${pkg.version} - see vendor/SCRATCH-VM-LICENSE.txt and vendor/README.md */\n`;
const out = path.join(__dirname, '..', 'vendor', 'scratch-vm.js');
fs.writeFileSync(out, header + fs.readFileSync(tmp + '.min.js', 'utf8'));
fs.unlinkSync(tmp); fs.unlinkSync(tmp + '.min.js');
console.log('stripped', stripped, 'bytes of base64; wrote', out, fs.statSync(out).size, 'bytes');
