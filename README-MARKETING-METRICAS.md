# Portfólio V4 — Marketing e métricas

## Preservação
- `scripts/build.mjs`, `projects.json`, estrutura de projetos e Dockerfile existente não foram alterados.
- `assets/analytics.js` apenas emite eventos; indisponibilidade do serviço não afeta navegação.
- O Dockerfile original continua publicando o site sem analytics. **Para ativar métricas, use `compose.analytics.yml` como aplicação Compose no Dokploy**, em um ambiente de teste antes de migrar o domínio. Não configure duas aplicações com o mesmo domínio.

## Ativação no Dokploy
1. Crie aplicação Compose a partir do repositório, apontando para `compose.analytics.yml`.
2. Defina `ANALYTICS_PASSWORD` (mínimo 16 caracteres, senha forte) e opcionalmente `ANALYTICS_USER`.
3. Vincule o domínio `josemendes.dev.br` ao serviço `site` na porta 80 **somente após homologação em domínio temporário**. Configure `SITE_ORIGIN` no Compose e a URL de origem correspondente ao domínio utilizado nos testes.
4. O painel estará em `https://DOMINIO/_metrics/dashboard` com autenticação HTTP Basic; mantenha HTTPS ativo no Traefik e restrinja acesso ao painel por política de rede quando possível.
5. O volume `analytics-data` mantém os dados entre reinícios. Configure backup e prazo de retenção conforme sua política de privacidade.

## O que mede
Visualizações (não visitantes únicos), fontes via referrer, campanhas UTM e cliques em e-mail/WhatsApp. A geolocalização não é coletada. Sem cookies, identificadores persistentes ou IP armazenado; IP é utilizado temporariamente em memória para limitação de abusos. Métricas de bots são filtradas por heurística básica, não totalmente eliminadas.

## Marketing e SEO
As páginas existentes, `sitemap.xml`, `robots.txt`, links canônicos e a seção Serviços são preservados. O Google Search Console e o Bing Webmaster Tools precisam de verificação de propriedade externa, não realizada por este pacote.

## Limites e segurança
O serviço analytics é construído com `analytics/Dockerfile`, sem dependência de montagem de arquivo do repositório. A configuração de Traefik/Dokploy não foi aplicada aqui. O dashboard usa Basic Auth sobre HTTPS; recomenda-se adicionalmente controle de acesso no proxy. Os cabeçalhos de segurança do Nginx não foram ampliados nesta entrega para evitar quebrar recursos existentes sem homologação de CSP. O rastreamento fica inativo no Dockerfile antigo (requisições /_metrics/event recebem 404).
