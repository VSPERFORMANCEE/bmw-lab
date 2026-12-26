// Build the engine pages beside the existing BMW simulator.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const out = path.resolve(__dirname, '../output');
const dest = path.join(out, 'bmw-lab/engines');
const assets = path.join(__dirname, '3D');
for (const args of [
  ['build.cjs', '--audit'], ['build.cjs'], ['library.cjs', 'test'],
  ['verify.cjs'], ['scaffold.cjs'], ['library.cjs', 'web'],
  ['gtibuild.cjs'], ['gallery.cjs'], ['battle.cjs']
]) execFileSync(process.execPath, args, { cwd: __dirname, stdio: 'inherit' });

fs.mkdirSync(path.join(dest, '3D'), {recursive: true});
// Rebuild the race selector from the same vehicles and IDs as Battle.
const series17 = new Set(Object.keys(require('./race-catalogue.cjs').bodies));
const models = new Map(Object.entries(require('./race-catalog.json'))
  .flatMap(([file, car]) => car.ids.map(id => [id, file.slice(0, -4)])));
const fleet = require('./cars.json').map(({id, slug, brand, name, gen, years, engine, values, url, photo}) => {
  assert(models.has(id) && values[1] && /^https:\/\/vsperformance\.ru\//.test(url), 'Fleet entry ' + id);
  const model = name.startsWith(brand + ' ') ? name : brand + ' ' + name;
  return {id, slug, brand, model, gen, years, engine, hp: values[0][0], tuned: values[1][0],
    url, photo, recent: series17.has(models.get(id))};
}).sort((a,b) => a.model.localeCompare(b.model, 'ru', {numeric:true}) ||
  a.years.localeCompare(b.years) || a.hp - b.hp);
const selector = fs.readFileSync(path.join(__dirname, 'fleet.html'), 'utf8')
  .replace('@@FLEET@@', () => JSON.stringify(fleet).replaceAll('<', '\\u003c'));
fs.writeFileSync(path.join(dest, 'Fleet.html'), selector);
for (const page of ['VSP12/index.html','VSP12/Audi.html','VSP12/Battle.html',...require('./cars.json').map(c=>'VSP12/'+c.slug+'.html'), 'VSP12/Motors.html', 'EA888/EA888.html']) {
  const src = path.join(out, page);
  assert(!/@@[A-Z]+@@/.test(fs.readFileSync(src, 'utf8')), page);
  fs.copyFileSync(src, path.join(dest, path.basename(page)));
}
for(const file of ['ea888.js',...Object.keys(require('./race-catalog.json'))]){
  fs.copyFileSync(path.join(out,'VSP12',file),path.join(dest,file));
}
fs.cpSync(path.join(out,'VSP12/cars'),path.join(dest,'cars'),{recursive:true});
for(const car of require('./cars.json')){
 const doc=fs.readFileSync(path.join(dest,car.slug+'.html'),'utf8');
 assert(doc.includes('data-vehicle="'+car.id+'"')&&doc.includes(car.url)&&doc.includes('src="ea888.js?v='),car.slug);
 const prices=[...doc.matchAll(/<a class="priceLink" href="([^"]+)"/g)];
 assert(prices.length===2&&prices.every(m=>m[1]===car.url),car.slug+' price link');
 assert(fs.statSync(path.join(dest,'cars',car.photo+'.webp')).size>500);
}
const gallery = fs.readFileSync(path.join(dest, 'index.html'), 'utf8');
const keys = new Set(Array.from(gallery.matchAll(/Motors\.html#([A-Z0-9]+)/g), m => m[1]));
assert.equal(keys.size, 12);
for (const key of [...keys, 'EA888']) {
  for (const ext of key === 'EA888' ? ['glb', 'blend'] : ['webp', 'glb', 'blend']) {
    const file = key + '.' + ext;
    const src = path.join(assets, file);
    // Large GLBs are stored losslessly compressed in Git and served as native GLB.
    const bytes = fs.existsSync(src) ? fs.readFileSync(src)
      : require('node:zlib').gunzipSync(fs.readFileSync(src + '.gz'));
    if (ext === 'glb') {
      assert.equal(bytes.toString('ascii', 0, 4), 'glTF', file);
      assert.equal(bytes.readUInt32LE(8), bytes.length, file);
    } else if (ext === 'webp') assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file);
    else assert(bytes.length > 500000, file);
    fs.writeFileSync(path.join(dest, '3D', file), bytes);
  }
}
require('./lab.cjs')(dest);
require('./tuning-links.cjs')(dest);
console.log('Pages ready:', dest);
