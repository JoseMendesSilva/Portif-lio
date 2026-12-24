# Portfólio — descoberta automática e implantação

## Contrato
- Cada pasta `projects/<id>/` com `index.html` e `project.json` válido é descoberta no build.
- `project.json` contém `workingName`, `category`, `status`, `summary` (e opcionalmente `publicName`, `nameStatus`).
- Pastas sem `index.html` são ignoradas; pastas com página mas sem metadados fazem o build falhar explicitamente.
- `projects.json` é **gerado** no build; não editar manualmente.
- A home recebe cartões pré-renderizados para SEO, e `assets/site.js` continua lendo `projects.json` para atualizar a renderização. Não editar cartões manualmente.
- O sitemap e o robots.txt são gerados no build.

## Local
`node scripts/build.mjs` e `node --test tests/*.test.mjs`. Não requer `npm install` nem pacotes pagos.

## Dokploy
Configurar o aplicativo para build por **Dockerfile** (`Dockerfile` na raiz), com porta interna **80** e domínio HTTPS existente no Traefik. O Dockerfile usa Node apenas na fase de build e Nginx na execução. Não é necessário apagar a publicação atual: fazer backup, mudar o build e publicar uma nova revisão, mantendo domínio e volumes existentes. Não alterar Traefik global.

## Importante
O build detecta arquivos do repositório. Uma nova pasta requer commit/push e novo deployment. Não há varredura em tempo real de pastas do servidor. Não executar `node scripts/build.mjs` em produção sem necessidade. O rastreamento de visitantes continua desativado; a política de privacidade e a configuração de segurança precisam de revisão antes de ativar analytics.
