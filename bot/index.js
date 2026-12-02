const fs = require('fs');
const path = require('path');
const chunksDir = path.join(__dirname, 'chunks');
const files = fs.readdirSync(chunksDir).filter((f) => f.startsWith('chunk_')).sort();
const code = files.map((f) => fs.readFileSync(path.join(chunksDir, f), 'utf8')).join('');
const out = path.join(__dirname, '_assembled.js');
fs.writeFileSync(out, code, 'utf8');
require('./_assembled.js');
