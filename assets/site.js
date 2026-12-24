document.querySelector('#year')?.replaceChildren(document.createTextNode(new Date().getFullYear()));
// A home já recebe HTML pré-renderizado no build (SEO e fallback sem JavaScript).
// A consulta dinâmica preserva o contrato original projects.json -> #catalog.
(async () => {
  const target = document.getElementById('catalog');
  if (!target) return;
  try {
    const response = await fetch('projects.json', {cache: 'no-cache'});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const projects = await response.json();
    if (!Array.isArray(projects)) throw new Error('Catálogo inválido');
    const fragment = document.createDocumentFragment();
    for (const p of projects) {
      if (!p || !/^[a-z0-9][a-z0-9-]*$/.test(p.id) || p.url !== `projects/${p.id}/`) continue;
      const card = document.createElement('article'); card.className = 'card jms-card';
      const status = document.createElement('span'); status.className = 'tag jms-pill'; status.textContent = p.status || '';
      const work = document.createElement('span'); work.className = 'work jms-pill'; work.textContent = 'nome de projeto';
      const category = document.createElement('div'); category.className = 'k'; category.style.marginTop = '14px'; category.textContent = p.category || '';
      const title = document.createElement('h3'); title.textContent = p.publicName || p.workingName || p.id;
      const summary = document.createElement('p'); summary.textContent = p.summary || '';
      const link = document.createElement('a'); link.className = 'link'; link.href = p.url; link.textContent = 'Explorar solução →';
      card.append(status, ' ', work, category, title, summary, link); fragment.append(card);
    }
    if (fragment.childElementCount) target.replaceChildren(fragment);
  } catch (error) { console.warn('Catálogo dinâmico indisponível; mantendo HTML pré-renderizado.', error); }
})();
