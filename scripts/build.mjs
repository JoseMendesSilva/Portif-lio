import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.env.SITE_URL || 'https://josemendes.dev.br';
if (!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(base)) throw Error('SITE_URL deve ser origem HTTPS sem caminho');
const projectRoot = path.join(root, 'projects');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const folders = fs.readdirSync(projectRoot, {withFileTypes:true}).filter(d=>d.isDirectory() && !d.isSymbolicLink()).map(d=>d.name).sort();
const entries=[];
for(const id of folders){
 if(!/^[a-z0-9][a-z0-9-]*$/.test(id)) throw Error('ID inválido: '+id);
 const dir=path.join(projectRoot,id), page=path.join(dir,'index.html'), meta=path.join(dir,'project.json');
 if(!fs.existsSync(page)) continue; // não publicar pastas incompletas
 if(!fs.existsSync(meta)) throw Error(`Metadados ausentes para ${id}: projects/${id}/project.json`);
 const data=JSON.parse(fs.readFileSync(meta,'utf8'));
 for(const k of ['workingName','category','status','summary']) if(typeof data[k]!=='string'||!data[k].trim()) throw Error(`${id}: campo ${k} obrigatório`);
 if(data.id && data.id!==id) throw Error(`${id}: id diferente do diretório`);
 entries.push({id,workingName:data.workingName,publicName:data.publicName||null,nameStatus:data.nameStatus||'working',category:data.category,status:data.status,summary:data.summary,url:`projects/${id}/`});
}
if(!entries.length) throw Error('Nenhum projeto válido; build interrompido');
const catalog=JSON.stringify(entries,null,2)+'\n';
fs.writeFileSync(path.join(root,'projects.json'),catalog);
const cards=entries.map(p=>`<article class="card jms-card"><span class="tag jms-pill">${esc(p.status)}</span> <span class="work jms-pill">nome de projeto</span><div class="k" style="margin-top:14px">${esc(p.category)}</div><h3>${esc(p.publicName||p.workingName)}</h3><p>${esc(p.summary)}</p><a class="link" href="${esc(p.url)}">Explorar solução →</a></article>`).join('');
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const start=html.match(/<div\b[^>]*\bid="catalog"[^>]*>/i);
if(!start) throw Error('Elemento #catalog ausente na home');
const from=start.index+start[0].length;
const tag=/<\/?div\b[^>]*>/gi;tag.lastIndex=from;let depth=1, to=-1, match;
while((match=tag.exec(html))){depth+=/^<\/div/i.test(match[0])?-1:1;if(depth===0){to=match.index;break;}}
if(to<0)throw Error('HTML #catalog sem fechamento');
html=html.slice(0,from)+cards+html.slice(to);
fs.writeFileSync(path.join(root,'index.html'),html);
const urls=[base+'/',...entries.map(p=>base+'/'+p.url)];
fs.writeFileSync(path.join(root,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>`  <url><loc>${esc(u)}</loc></url>`).join('\n')+'\n</urlset>\n');
fs.writeFileSync(path.join(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
console.log(`Catálogo: ${entries.length} projetos; páginas, home e sitemap atualizados.`);

// Validação obrigatória: todos os projetos devem estar na Home gerada e no sitemap.
const generatedHome=fs.readFileSync(path.join(root,'index.html'),'utf8');
const generatedSitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const project of entries){
 if(!generatedHome.includes(`href="${project.url}"`)) throw Error(`Home sem cartão: ${project.id}`);
 if(!generatedSitemap.includes(`${base}/${project.url}`)) throw Error(`Sitemap sem projeto: ${project.id}`);
}
const revision=process.env.GIT_COMMIT_SHA || process.env.COMMIT_SHA || 'build-local';
fs.writeFileSync(path.join(root,'build-info.json'),JSON.stringify({revision,projectCount:entries.length,projectIds:entries.map(p=>p.id)},null,2)+'\n');
