# Back-end do Voratissa (Supabase)

Projeto **voratissa** (`fsdtghmvblsezrdqexrl`), região **sa-east-1 (São Paulo)**, plano grátis.
Mesmo modelo do Veliora: Postgres + RLS multiempresa, Auth, Storage, Edge Functions e pg_cron.

## Segurança em uma frase

Toda tabela tem `escritorio_id` e RLS: cada usuário só enxerga o próprio escritório
(`current_escritorio_id()`), com permissões por perfil (`tem_perfil()`), e processos
sigilosos só aparecem para sócios, para o responsável e para membros (`pode_ver_processo()`).

| Perfil | O que acessa |
| --- | --- |
| socio | Tudo do escritório, configurações, equipe, auditoria |
| advogado | Processos não sigilosos (e os sigilosos em que é responsável/membro), clientes, documentos; consulta o financeiro |
| estagiario | Como o advogado, sem financeiro e sem excluir processos |
| financeiro | Financeiro completo, clientes e agenda; processos não sigilosos |
| correspondente | Só os processos em que foi incluído como membro |

## Migrações (`migrations/`)

| Arquivo | Conteúdo |
| --- | --- |
| 0001 | Extensões e funções de RLS |
| 0002 | Escritórios, usuários, convites, assinatura do SaaS, faturas, notificações, auditoria, limite de requisições, uso de IA |
| 0003 | Geradores de RLS, clientes, funil de captação, processos, membros e sigilo, partes, andamentos, monitoramentos, publicações |
| 0004 | Calendário forense (feriados 2024–2035 e recesso), motor de prazos, agenda, audiências, tarefas, fluxos, comentários com menções |
| 0005 | Documentos, revisão de peças, modelos, assinatura por link, trechos para a IA (pgvector), Storage, reuniões, WhatsApp/e-mail |
| 0006 | Honorários, lançamentos, cobranças, régua, timesheet, valores judiciais, guias de custas |
| 0007 | Teses, jurisprudência, correspondentes, diligências, metas, campos personalizados, IA (conversas e ações com desfazer), páginas públicas |
| 0008 | Cadastro do teste grátis, convites, painel Início, busca global, conflito de interesses, auditoria, LGPD, ingestão dos tribunais, painel Growthfy, rotinas agendadas |
| 0009 | Permissões das funções (Security Advisor) |
| 0010 | Índices das chaves estrangeiras (Performance Advisor) |

## Motor de prazos

`calcular_prazo(inicio, dias, contagem, uf, tribunal, municipio, escritorio, dobro)`:
exclui o dia do início, conta só dias úteis (ou corridos, pulando suspensões), respeita
feriados nacionais, forenses, estaduais, municipais, do tribunal e do escritório, e o
recesso de 20/12 a 20/01 (CPC art. 220). O vencimento em dia não útil é prorrogado.
Ao criar um prazo com `data_inicio` e `dias`, o banco calcula `data_fim` e o prazo
interno (2 dias úteis antes). Feriados estaduais e municipais são cadastrados por escritório.

## Edge Functions (`functions/`)

- `cadastro` (pública): cria o teste grátis de 7 dias sem cartão.
- `convidar-membro` (exige login de sócio): convida por e-mail e respeita o limite de usuários do plano.

Variáveis opcionais das funções: `APP_URL` (ex.: `https://voratissa.com`) e `APP_ORIGIN` (CORS).

## Rotinas (pg_cron, horário UTC)

- `voratissa-alertas-prazo` 10:00 (07:00 em Brasília): avisos de prazo e escalonamento para sócios.
- `voratissa-rotina-diaria` 09:15: marca lançamentos atrasados, expira convites, mantém o calendário forense.
- `voratissa-expirar-testes` a cada hora: encerra testes grátis vencidos sem assinatura.

## Pendente de decisão

- API de tribunais e publicações (a ingestão já está pronta: `ingerir_andamentos` e `ingerir_publicacao`).
- Gateway de cobrança (Mercado Pago/Stripe) e as funções de webhook.
- Provedor de IA (as tabelas `ia_conversas`, `ia_acoes`, `uso_ia` e `documento_trechos` já existem).
