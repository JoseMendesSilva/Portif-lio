import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const projects=JSON.parse(fs.readFileSync(path.join(root,'projects.json'),'utf8'));
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
test('IDs únicos e páginas e metadados existentes',()=>{
 assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
 for(const p of projects){assert.ok(fs.existsSync(path.join(root,p.url,'index.html')),p.id);assert.ok(fs.existsSync(path.join(root,p.url,'project.json')),p.id);}
});
test('home pré-renderizada e sitemap contêm todos os projetos',()=>{
 for(const p of projects){assert.ok(home.includes(`href="${p.url}"`),p.id);assert.ok(sitemap.includes(`/projects/${p.id}/`),p.id);}
});
test('apenas o build renderiza os cartões, sem substituição no navegador',()=>{
 const js=fs.readFileSync(path.join(root,'assets/site.js'),'utf8');
 assert.ok(!js.includes("fetch('projects.json'"));
 assert.ok(!js.includes('replaceChildren(fragment)'));
 assert.ok(!js.includes('innerHTML'));
 for(const p of projects) assert.equal(home.split(`href="${p.url}"`).length-1,1,p.id);
});
