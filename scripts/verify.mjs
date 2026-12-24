import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const list=JSON.parse(fs.readFileSync(path.join(root,'projects.json'),'utf8'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const info=JSON.parse(fs.readFileSync(path.join(root,'build-info.json'),'utf8'));
if(list.length!==info.projectCount)throw Error('Contagem divergente');
for(const p of list){
 if(!fs.existsSync(path.join(root,p.url,'index.html')))throw Error('Página ausente: '+p.id);
 if(!html.includes('href="'+p.url+'"'))throw Error('Cartão ausente: '+p.id);
 if(!sitemap.includes('/'+p.url))throw Error('Sitemap ausente: '+p.id);
}
console.log('VERIFICADO:',list.length,'projetos; HTML, páginas e sitemap sincronizados.');
