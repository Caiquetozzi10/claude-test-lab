# Cortex Studio — Arquitetura inicial

## Objetivo

Plataforma privada para transformar vídeos autorizados e transmissões ao vivo em clipes verticais/horizontais, com revisão humana, download e publicação por APIs oficiais.

## Decisões de produto

- Estratégia híbrida: orquestração e experiência próprias; provedores externos plugáveis para transcrição, análise semântica e publicação.
- Fontes: vídeos do YouTube que o usuário tenha direito de processar, lives (YouTube Live, Twitch e Kick, conforme acesso e termos de cada plataforma) e upload local.
- Saídas: arquivo para download e publicação direta após autorização OAuth.
- Aprovação humana antes de qualquer publicação automática.
- Interface privada, sem cadastro público nesta primeira fase.

## Arquitetura proposta

```text
React + TanStack Start
        |
        v
API / Orquestrador (Node.js)
        |---- PostgreSQL (projetos, jobs, clipes, conexões)
        |---- Object Storage (originais, proxies, clipes, legendas)
        |---- Fila de jobs (Redis/BullMQ)
        |
        +--> Ingestão
        |      |-- Upload assinado
        |      |-- YouTube: URL/metadados e fontes autorizadas
        |      |-- Lives: HLS/RTMP ou APIs oficiais, por conector
        |
        +--> Pipeline de mídia
        |      |-- FFmpeg: normalização, segmentos, crop, render
        |      |-- ASR: Whisper local ou provedor compatível
        |      |-- Análise: transcrição + sinais de áudio/cena + LLM
        |      |-- Tracking de rosto/enquadramento: etapa opcional
        |
        +--> Revisão
        |      |-- seleção de momentos
        |      |-- editor de legenda e enquadramento
        |      |-- aprovação do usuário
        |
        +--> Distribuição
               |-- YouTube Data API
               |-- TikTok Content Posting API
               |-- Meta Graph API (Facebook Reels)
```

## Domínios e módulos

1. **Projects** — origem, proprietário, configurações e estado.
2. **Ingestion** — upload, importação e captura segmentada de live.
3. **Media assets** — originais, proxies, thumbnails, clipes e legendas.
4. **Processing jobs** — fila, tentativas, progresso, logs e cancelamento.
5. **AI analysis** — transcrição, detecção de momentos, classificação e justificativas.
6. **Clip editor** — in/out points, proporção, safe areas, legendas, identidade visual e render.
7. **Destinations** — conexões OAuth, permissões, contas e tokens cifrados.
8. **Publishing** — revisão, agendamento, upload, status e erros retornados pela plataforma.

## Modelo de dados inicial

- `profiles`: usuário proprietário e preferências.
- `projects`: fonte, URL, título, estado e configurações.
- `media_assets`: arquivos e metadados técnicos.
- `processing_jobs`: tipo, status, progresso, tentativas e erro.
- `transcripts`: segmentos de fala com timestamps.
- `clips`: timecodes, score, título, proporção e status de revisão.
- `clip_renders`: renderizações, codec, resolução e storage key.
- `social_accounts`: provedor, identificador da conta e escopos OAuth.
- `publishing_jobs`: destino, agendamento, status e ID remoto.

## Pipeline recomendado

1. Criar projeto e validar a origem e os direitos de uso.
2. Fazer upload direto para storage ou resolver uma fonte permitida.
3. Gerar proxy e extrair áudio com FFmpeg.
4. Transcrever com timestamps.
5. Pontuar janelas candidatas usando contexto semântico, mudanças de assunto, energia de áudio e limites de fala.
6. Gerar clipes candidatos e permitir ajustes manuais.
7. Renderizar com FFmpeg: crop 9:16/16:9, legendas, safe zones e áudio normalizado.
8. Armazenar render e liberar download.
9. Após aprovação, publicar via integração oficial e registrar o resultado.

## Lives em tempo real

Usar ingestão segmentada e processamento incremental, não baixar a live inteira. Um worker acompanha o manifesto/segmentos autorizados, mantém uma janela de buffer e envia blocos fechados para transcrição e análise. Clipes só são renderizados quando há contexto suficiente e limites seguros. A disponibilidade de ingestão varia por plataforma; não presumir que uma URL pública possa ser capturada livremente.

## Segurança e conformidade

- Não armazenar senhas de redes sociais.
- OAuth com escopos mínimos; tokens cifrados no servidor.
- Segredos apenas em variáveis de ambiente/secret manager, nunca no bundle web ou Git.
- URLs de upload assinadas e limites de tamanho/duração.
- Validar MIME real, extensão, codec e duração; isolar FFmpeg em worker/container.
- Rate limiting, quotas, limpeza de arquivos temporários e logs sem tokens.
- Respeitar direitos autorais, termos das plataformas e permissões do titular.
- RLS por proprietário para dados privados.
- Publicação exige confirmação explícita e mantém trilha de auditoria.

## Fases de implementação

### Fase 1 — Fundação de produto
Dashboard responsivo, navegação, formulário de novo projeto, biblioteca local de interface, estados vazios e estrutura de integração. Esta é a entrega inicial; não executa transcodificação nem publicação real.

### Fase 2 — Backend e persistência
Supabase/PostgreSQL, autenticação privada, storage, schema/RLS e API de projetos/jobs.

### Fase 3 — Pipeline de mídia
Worker Node.js, FFmpeg, fila BullMQ/Redis, upload e download real, transcrição e geração de candidatos.

### Fase 4 — Lives
Conectores por plataforma, ingestão segmentada, buffer, detecção incremental e monitoramento de saúde.

### Fase 5 — Editor e publicação
Editor de clipes, render final, OAuth, APIs oficiais, agendamento, retries e auditoria.

## Critérios de aceite da primeira fase

- Interface utilizável em desktop, tablet e smartphone.
- Navegação entre Visão geral, Criar cortes, Lives, Biblioteca e Publicações.
- Upload com validação de tipo e seleção de arquivo.
- Validação básica de URL antes de adicionar projeto.
- Configurações de quantidade, duração, idioma, formato, legendas e destinos.
- Estado transparente: a fila atual é local à sessão e não afirma que houve processamento real.
