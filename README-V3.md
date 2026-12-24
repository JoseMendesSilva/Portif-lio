# Portfólio V3 — 15 projetos

Base: portfólio consolidado V2 fornecido pelo usuário. Integração local do CSS compilado JMS Bootstrap; estilos anteriores preservados para compatibilidade. Catálogo renderizado em HTML para descoberta por buscadores, mantendo projects.json como fonte de dados.

## Entrega
- 15 páginas de projetos, incluindo JMS Authenticator;
- metadados SEO, canônicas, Open Graph e Schema.org;
- sitemap.xml com home e 15 projetos;
- seção de serviços e página de privacidade;
- exemplo de cabeçalhos de segurança para Traefik;
- orientação de analytics sem ativar rastreamento.

## Implantação
Publicar os arquivos estáticos no Dokploy como já é feito hoje. Não copiar a pasta deploy para configuração ativa sem revisar routers, certificados e política CSP. Verificar DNS, HTTPS, sitemap e Search Console após publicação. Não foram alterados o servidor, o Traefik ou o GitHub.

## Limites
JMS Authenticator: descrição baseada somente no relato de uso, sem auditoria de fontes. Analytics não está ativo; é necessária implantação e configuração posterior. Segurança de cabeçalhos depende de aplicação no proxy. O CSS do JMS Bootstrap foi integrado, mas não foi realizada migração integral de componentes nem homologação visual em navegador.

## Modernização visual
- JMS Bootstrap minificado e bundle local preservados.
- Design system responsivo próprio em `assets/site.css`, aplicado aos 15 projetos.
- Alternância de tema claro/escuro em `assets/theme.js` (preferência local).
- Menu móvel acessível, estados de foco, redução de movimento e cartões atualizados.
- Sem scripts externos de rastreamento; sem alterações no servidor.
