# Publicacao unica com persistencia automatica

O arquivo `compose.yaml` define **um unico servico `portfolio`**, que utiliza o Dockerfile do projeto e inclui o site e a API de metricas no mesmo container. O volume nomeado `portfolio_analytics_data` e criado automaticamente pelo Docker Compose; **nenhum cliente precisa acessar o servidor, criar diretorios ou configurar montagem manualmente**.

## Migracao unica da aplicacao existente no Dokploy

1. Preservar a aplicacao atual e seus dominios. Antes de mudar o tipo de build, guardar um ponto de retorno.
2. No painel da aplicacao atual, configurar a modalidade Docker Compose (se a versao do Dokploy nao permitir alterar o tipo, a migracao exigira procedimento administrativo de plataforma; nao criar aplicacao paralela sem autorizacao).
3. Selecionar `compose.yaml`, servico `portfolio`, porta interna `80` e manter o dominio existente. **Nao cadastrar dominio em duas aplicacoes simultaneamente.**
4. Definir apenas `ANALYTICS_PASSWORD` no ambiente (minimo 16 caracteres). `ANALYTICS_USER` e `SITE_ORIGIN` sao opcionais.
5. Publicar. O Docker cria o volume nomeado automaticamente e o reusa nas proximas publicacoes sob o mesmo nome.

## Verificacoes

- `/build-info.json` retorna o numero de projetos.
- `/_metrics/dashboard` exige autenticacao e exibe o painel.
- Acessar a Home sem DNT/GPC, depois verificar um novo evento no painel.
- Atualizar a aplicacao e verificar que o historico permanece.

## Limites importantes

- A criacao do volume e automatica, mas **backup e recuperacao de desastre** dependem da plataforma de hospedagem. O Docker Compose nao fornece backup sozinho.
- **Nao executar** `docker compose down -v` nem excluir o volume ao desinstalar. Se a plataforma remover o volume, os dados serao perdidos.
- A mudanca de Dockerfile para Compose no Dokploy depende das capacidades da versao instalada. Ela nao foi executada nem homologada neste ambiente.
- O contador mede eventos, nao visitantes unicos. O navegador pode bloquear o rastreamento.
