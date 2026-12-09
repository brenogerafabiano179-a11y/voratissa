-- Voratissa — documentos (GED, versões, revisão, modelos, assinatura),
-- trechos para a IA ler os autos, Storage, reuniões e comunicação (WhatsApp/e-mail).

create table public.documentos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  cliente_id uuid references public.clientes (id) on delete set null,
  pasta text,
  nome text not null,
  tipo text not null default 'arquivo' check (tipo in ('arquivo', 'peca', 'contrato', 'procuracao', 'autos', 'prova', 'comprovante', 'outro')),
  storage_path text,
  mime text,
  tamanho_bytes bigint,
  versao integer not null default 1,
  documento_original_id uuid references public.documentos (id) on delete cascade,
  conteudo_html text,
  texto_extraido text,
  busca tsvector generated always as (to_tsvector('portuguese', coalesce(nome, '') || ' ' || coalesce(texto_extraido, ''))) stored,
  ocr_status text not null default 'pendente' check (ocr_status in ('pendente', 'processando', 'concluido', 'erro', 'nao_aplica')),
  status_revisao text not null default 'rascunho' check (status_revisao in ('rascunho', 'em_revisao', 'ajustes', 'aprovado')),
  visivel_cliente boolean not null default false,
  criado_por uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index documentos_processo_idx on public.documentos (processo_id);
create index documentos_cliente_idx on public.documentos (cliente_id);
create index documentos_escritorio_idx on public.documentos (escritorio_id, created_at desc);
create index documentos_original_idx on public.documentos (documento_original_id);
create index documentos_busca_idx on public.documentos using gin (busca);
select interno.updated_at('documentos');
select interno.rls_processo('documentos', array['socio', 'advogado', 'estagiario', 'financeiro', 'correspondente']);

-- Fluxo de revisão de peças: estagiário → advogado → sócio.
create table public.revisoes_documento (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  documento_id uuid not null references public.documentos (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  etapa integer not null,
  revisor_id uuid not null references public.usuarios (id) on delete cascade,
  status text not null default 'pendente' check (status in ('pendente', 'aprovado', 'ajustes')),
  comentario text,
  decidido_em timestamptz,
  created_at timestamptz not null default now(),
  unique (documento_id, etapa)
);
create index revisoes_revisor_idx on public.revisoes_documento (revisor_id, status);
select interno.rls_processo('revisoes_documento', array['socio', 'advogado', 'estagiario']);

create table public.modelos_documento (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid references public.escritorios (id) on delete cascade,
  nome text not null,
  categoria text not null,
  area text,
  conteudo_html text not null,
  variaveis text[] not null default '{}',
  usos integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select interno.updated_at('modelos_documento');
alter table public.modelos_documento enable row level security;
-- Modelos globais (escritorio_id nulo) são da plataforma e todos leem.
create policy modelos_select on public.modelos_documento for select to authenticated
  using (escritorio_id is null or escritorio_id = (select public.current_escritorio_id()));
create policy modelos_write on public.modelos_documento for all to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado']))) or (select public.is_platform_admin()))
  with check ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado']))) or (select public.is_platform_admin()));

-- Assinatura eletrônica por link com token (mesmo modelo do orçamento assinado do Veliora).
create table public.assinaturas_documento (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  documento_id uuid not null references public.documentos (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  signatario_nome text not null,
  signatario_email text,
  signatario_documento text,
  token text not null unique default encode(extensions.gen_random_bytes(24), 'hex'),
  status text not null default 'pendente' check (status in ('pendente', 'visualizado', 'assinado', 'recusado', 'expirado')),
  assinado_em timestamptz,
  ip text,
  user_agent text,
  hash_documento text,
  expira_em timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now()
);
create index assinaturas_documento_idx on public.assinaturas_documento (documento_id);
select interno.rls_processo('assinaturas_documento', array['socio', 'advogado', 'estagiario']);

-- Assinatura pública: quem tem o token vê o documento e assina, sem login.
create or replace function public.assinatura_por_token(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
begin
  select a.id, a.signatario_nome, a.status, a.expira_em, d.nome as documento, d.conteudo_html, e.nome as escritorio, e.logo_path, e.cor_primaria
    into r
  from public.assinaturas_documento a
  join public.documentos d on d.id = a.documento_id
  join public.escritorios e on e.id = a.escritorio_id
  where a.token = p_token;
  if not found then
    return null;
  end if;
  if r.status = 'pendente' then
    update public.assinaturas_documento set status = 'visualizado' where id = r.id;
  end if;
  return to_jsonb(r) - 'id';
end;
$$;

create or replace function public.assinar_por_token(p_token text, p_ip text default null, p_user_agent text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  update public.assinaturas_documento a
     set status = 'assinado', assinado_em = now(), ip = p_ip, user_agent = p_user_agent,
         hash_documento = encode(extensions.digest(coalesce((select d.conteudo_html from public.documentos d where d.id = a.documento_id), a.documento_id::text), 'sha256'), 'hex')
   where a.token = p_token and a.status in ('pendente', 'visualizado') and a.expira_em > now()
  returning a.id into v_id;
  return v_id is not null;
end;
$$;
grant execute on function public.assinatura_por_token(text) to anon, authenticated;
grant execute on function public.assinar_por_token(text, text, text) to anon, authenticated;

-- Trechos dos autos com embeddings, para a IA responder citando as folhas.
create table public.documento_trechos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  documento_id uuid not null references public.documentos (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  pagina_inicio integer,
  pagina_fim integer,
  conteudo text not null,
  embedding extensions.vector(1536),
  created_at timestamptz not null default now()
);
create index documento_trechos_documento_idx on public.documento_trechos (documento_id);
create index documento_trechos_processo_idx on public.documento_trechos (processo_id);
create index documento_trechos_embedding_idx on public.documento_trechos using hnsw (embedding extensions.vector_cosine_ops);
select interno.rls_processo('documento_trechos', array['socio', 'advogado', 'estagiario']);

create or replace function public.buscar_trechos(p_processo_id uuid, p_embedding extensions.vector, p_limite integer default 8)
returns table (id uuid, documento_id uuid, pagina_inicio integer, pagina_fim integer, conteudo text, similaridade double precision)
language sql
stable
set search_path = ''
as $$
  select t.id, t.documento_id, t.pagina_inicio, t.pagina_fim, t.conteudo,
         1 - (t.embedding operator(extensions.<=>) p_embedding) as similaridade
  from public.documento_trechos t
  where t.processo_id = p_processo_id and public.pode_ver_processo(p_processo_id)
  order by t.embedding operator(extensions.<=>) p_embedding
  limit least(greatest(p_limite, 1), 30);
$$;

-- =====================================================================
-- Storage: arquivos em <escritorio_id>/... (privados)

insert into storage.buckets (id, name, public, file_size_limit)
values
  ('documentos', 'documentos', false, 52428800),
  ('gravacoes', 'gravacoes', false, 524288000),
  ('marca', 'marca', true, 2097152)
on conflict (id) do nothing;

create policy storage_escritorio_select on storage.objects for select to authenticated
  using (bucket_id in ('documentos', 'gravacoes', 'marca') and (storage.foldername(name))[1] = (select public.current_escritorio_id())::text);
create policy storage_escritorio_insert on storage.objects for insert to authenticated
  with check (bucket_id in ('documentos', 'gravacoes', 'marca') and (storage.foldername(name))[1] = (select public.current_escritorio_id())::text);
create policy storage_escritorio_update on storage.objects for update to authenticated
  using (bucket_id in ('documentos', 'gravacoes', 'marca') and (storage.foldername(name))[1] = (select public.current_escritorio_id())::text);
create policy storage_escritorio_delete on storage.objects for delete to authenticated
  using (bucket_id in ('documentos', 'gravacoes', 'marca') and (storage.foldername(name))[1] = (select public.current_escritorio_id())::text
         and (select public.tem_perfil(array['socio', 'advogado'])));

-- =====================================================================
-- Reuniões gravadas (transcrição e ata pela IA)

create table public.reunioes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  titulo text not null,
  cliente_id uuid references public.clientes (id) on delete set null,
  processo_id uuid references public.processos (id) on delete cascade,
  audiencia_id uuid references public.audiencias (id) on delete set null,
  data timestamptz not null default now(),
  duracao_segundos integer,
  gravacao_path text,
  status text not null default 'enviada' check (status in ('enviada', 'transcrevendo', 'pronta', 'erro')),
  transcricao jsonb not null default '[]',
  ata text,
  tarefas_sugeridas jsonb not null default '[]',
  participantes jsonb not null default '[]',
  criado_por uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index reunioes_escritorio_idx on public.reunioes (escritorio_id, data desc);
create index reunioes_processo_idx on public.reunioes (processo_id);
select interno.updated_at('reunioes');
select interno.rls_processo('reunioes', array['socio', 'advogado', 'estagiario']);

-- =====================================================================
-- Comunicação: integrações (WhatsApp, e-mail, Google), conversas e mensagens

create table public.integracoes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tipo text not null check (tipo in ('whatsapp', 'email', 'google_agenda', 'microsoft', 'tribunais', 'certificado', 'nfse', 'contabilidade', 'zapier')),
  status text not null default 'desconectado' check (status in ('conectado', 'desconectado', 'erro', 'expirado')),
  -- Só dados não secretos; tokens ficam no Vault (vault.secrets), referenciados por segredo_id.
  config jsonb not null default '{}',
  segredo_id uuid,
  conectado_por uuid references public.usuarios (id) on delete set null,
  ultimo_erro text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (escritorio_id, tipo)
);
select interno.updated_at('integracoes');
select interno.rls_tenant('integracoes', p_escrever => array['socio']);

create table public.conversas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  canal text not null check (canal in ('whatsapp', 'email', 'portal')),
  contato_nome text,
  contato_endereco text not null,
  assunto text,
  cliente_id uuid references public.clientes (id) on delete set null,
  processo_id uuid references public.processos (id) on delete set null,
  lead_id uuid references public.leads (id) on delete set null,
  atribuida_a uuid references public.usuarios (id) on delete set null,
  status text not null default 'aberta' check (status in ('aberta', 'pendente', 'resolvida', 'arquivada')),
  nao_lidas integer not null default 0,
  ultima_mensagem text,
  ultima_mensagem_em timestamptz,
  created_at timestamptz not null default now(),
  unique (escritorio_id, canal, contato_endereco)
);
create index conversas_caixa_idx on public.conversas (escritorio_id, canal, ultima_mensagem_em desc);
select interno.rls_processo('conversas', array['socio', 'advogado', 'estagiario', 'financeiro']);

create table public.mensagens (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  conversa_id uuid not null references public.conversas (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete set null,
  direcao text not null check (direcao in ('entrada', 'saida')),
  autor_id uuid references public.usuarios (id) on delete set null,
  conteudo text,
  anexos jsonb not null default '[]',
  status text not null default 'enviada' check (status in ('pendente', 'enviada', 'entregue', 'lida', 'falhou', 'recebida')),
  externo_id text,
  responde_a uuid references public.mensagens (id) on delete set null,
  automatica boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index mensagens_externo_unico on public.mensagens (conversa_id, externo_id) where externo_id is not null;
create index mensagens_conversa_idx on public.mensagens (conversa_id, created_at);
select interno.rls_processo('mensagens', array['socio', 'advogado', 'estagiario', 'financeiro']);

-- Mantém a prévia e o contador de não lidas da conversa.
create or replace function interno.mensagens_atualizar_conversa()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.conversas c
     set ultima_mensagem = left(coalesce(new.conteudo, '[anexo]'), 200),
         ultima_mensagem_em = new.created_at,
         nao_lidas = case when new.direcao = 'entrada' then c.nao_lidas + 1 else 0 end,
         status = case when new.direcao = 'entrada' and c.status = 'resolvida' then 'aberta' else c.status end
   where c.id = new.conversa_id;
  return new;
end;
$$;
create trigger mensagens_atualizar_conversa after insert on public.mensagens
  for each row execute function interno.mensagens_atualizar_conversa();

alter publication supabase_realtime add table public.mensagens, public.conversas;
