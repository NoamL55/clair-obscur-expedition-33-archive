import fs from 'node:fs';
import assert from 'node:assert/strict';
const data=JSON.parse(fs.readFileSync(new URL('../public/data/catalog.json',import.meta.url),'utf8'));
for(const collection of ['characters','builds','pictos','bosses','enemies','towerTrials','tips','bossIndex']){
 const rows=data[collection];assert(Array.isArray(rows),collection);
 assert.equal(new Set(rows.map(x=>x.id)).size,rows.length,'Duplicate id: '+collection);
 for(const row of rows){assert(/^[a-z0-9-]{1,80}$/.test(row.id),row.id);assert.equal(new URL(row.sourceUrl).protocol,'https:',row.id)}
}
assert.equal(data.characters.length,6);
assert.equal(data.pictos.length,210);
assert.equal(data.towerTrials.length,33);
const pictos=new Set(data.pictos.map(p=>p.id)),chars=new Set(data.characters.map(c=>c.id)),builds=new Set(data.builds.map(b=>b.id));
for(const p of data.pictos){assert(typeof p.effect==='string'&&p.effect.length>0,p.id);assert(p.cost===null||(Number.isInteger(p.cost)&&p.cost>=0),p.id)}
for(const b of data.builds){assert(chars.has(b.characterId));assert.equal(b.pictos.length,3);for(const id of [...b.pictos,...b.luminas])assert(pictos.has(id),b.id+' -> '+id);for(const id of b.team)assert(chars.has(id));}
for(const b of data.bosses){for(const id of b.buildIds)assert(builds.has(id),b.id+' -> '+id);for(const id of b.team)assert(chars.has(id));}
for(const c of data.characters)assert(fs.existsSync(new URL('../public/images/'+c.id+'.webp',import.meta.url)));
console.log(`Catalogue validé : ${data.characters.length} personnages, ${data.builds.length} builds, ${data.pictos.length} Pictos, ${data.enemies.length} ennemis, ${data.bosses.length+(data.bossIndex?.length??0)} boss, ${data.tips.length} astuces, ${data.towerTrials.length} épreuves ; références, identifiants et images cohérents.`);

