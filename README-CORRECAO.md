# Correção de renderização — Portfólio V4

Fonte: portfolio-v4-final(1).zip.

O mecanismo único de renderização é `scripts/build.mjs`, que descobre `projects/*/project.json`, gera `projects.json`, HTML estático da Home e sitemap. `assets/site.js` agora somente atualiza o ano. O teste anterior que exigia renderização dinâmica duplicada foi substituído por teste que proíbe essa duplicação.

**Publicação:** manter Dockerfile atual; fazer build/deploy da revisão atualizada. Não é necessário modificar Traefik. O HTML final é gerado no build, não ao abrir a página.

**Validação local:** build, verify, três testes e inclusão temporária do 16º projeto aprovados. **Não há homologação externa ou visual no servidor nesta entrega.**
