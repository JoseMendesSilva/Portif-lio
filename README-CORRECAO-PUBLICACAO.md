# Correção de publicação — V4

Fonte: portfolio-v4-final.zip fornecido pelo proprietário.

## Alterações delimitadas
- Preservado o gerador original de catálogo, páginas e sitemap.
- Nginx: HTML e catálogo sem cache persistente para evitar home antiga com catálogo novo.
- `build-info.json`: revisão e IDs publicados para diagnóstico pela interface do navegador.
- Build interrompido se a Home ou o sitemap não refletirem o catálogo.
- Healthcheck verifica existência de build-info.json.

## Publicação
Usar o Dockerfile na raiz do repositório e porta interna 80 no Dokploy. Não é necessário excluir a aplicação atual. Fazer commit dos arquivos do pacote, sem substituir a pasta `.git`. Depois de publicar, consultar `/build-info.json` e `/projects.json`; `projectCount` e número de entradas devem coincidir. Atualizar a Home em nova guia; não usar páginas antigas em cache.

## Limitações
Os testes aqui são locais, sem Docker Engine nem validação pública do Traefik. Esta entrega não instala estatísticas nem altera segurança do host.
