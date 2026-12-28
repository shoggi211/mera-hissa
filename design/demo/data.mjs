// The demo's data: the real pack without anyone who could show up under the made-up name, plus made-up lists.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { gunzipSync, gzipSync } from 'node:zlib';
const [, , P, out] = process.argv; mkdirSync(out + '/pack', { recursive: true });
const lines = gunzipSync(readFileSync(P + '/data/pack/names.txt.gz')).toString().split('\n').filter(Boolean);
const like = n => { const w = n.toUpperCase().split(/[^A-Z]+/).filter(Boolean), k = w.findIndex(x => /^S+[HA]*R+[AM]*MA+$/.test(x)); return k >= 0 && w.some((x, i) => i !== k && x[0] === 'S'); };
const keep = lines.filter(l => !like(l.split('\t')[0])); console.log('dropped', lines.length - keep.length, 'of', lines.length);
writeFileSync(out + '/pack/names.txt.gz', gzipSync(keep.join('\n'))); writeFileSync(out + '/pack/lists.json', readFileSync(P + '/data/pack/lists.json'));
const lists = JSON.parse(readFileSync(out + '/pack/lists.json')), at = [];
for (let k = 0; k < 5; k++) { const { names, ...l } = JSON.parse(readFileSync(`${out}/demo${k}.json`)); at.push(`${lists.length}:${names[0].p}`); lists.push(l); }
writeFileSync(out + '/pack/lists.json', JSON.stringify(lists)); writeFileSync(out + '/pack/names.txt.gz', gzipSync([...keep, `SUNITA SHARMA\t${at.join(' ')}`].join('\n')));
