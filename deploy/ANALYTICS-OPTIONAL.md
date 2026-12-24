# Métricas opcionais — não ativadas

Nenhum script de rastreamento está instalado no site. Para medir visitantes e origem, você pode implantar Umami separadamente no Dokploy, com banco e HTTPS próprios.

Após configurar o domínio, política de privacidade, retenção e avaliar requisitos LGPD, adicione o script oficial do seu Umami à página inicial e às páginas de projetos; use o ID real do website cadastrado. Não publique tokens ou senhas.

O Umami normalmente apresenta visualizações, referências, campanhas UTM e localização aproximada; não prometa contagem perfeita de pessoas únicas. Cliques de conversão podem ser configurados como eventos adicionais.

Alternativa de menor coleta: análise agregada de logs do Traefik, com anonimização e retenção curta. IP de origem pode depender da configuração confiável de proxies.
