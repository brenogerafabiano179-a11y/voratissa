-- Voratissa — geradores de RLS, clientes, captação (CRM) e processos

-- Equipe interna = todos os perfis menos o correspondente externo.
-- rls_tenant: leitura para p_ler, escrita para p_escrever, sempre no escritório do usuário.
create or replace function interno.rls_tenant(
  p_tabela text,
  p_ler text[] default array['socio', 'advogado', 'estagiario', 'financeiro'],
  p_escrever text[] default array['socio', 'advogado', 'estagiario', 'financeiro']
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_ler text := format('escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(%L::text[]))', p_ler);
  v_esc text := format('escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(%L::text[]))', p_escrever);
begin
  execute format('alter table public.%I enable row level security', p_tabela);
  execute format('create policy %I on public.%I for select to authenticated using ((%s) or (select public.is_platform_admin()))', p_tabela || '_select', p_tabela, v_ler);
  execute format('create policy %I on public.%I for insert to authenticated with check (%s)', p_tabela || '_insert', p_tabela, v_esc);
  execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', p_tabela || '_update', p_tabela, v_esc, v_esc);
  execute format('create policy %I on public.%I for delete to authenticated using (%s)', p_tabela || '_delete', p_tabela, v_esc);
end;
$$;

-- rls_processo: tabelas ligadas a um processo seguem o sigilo dele.
create or replace function interno.rls_processo(
  p_tabela text,
  p_escrever text[] default array['socio', 'advogado', 'estagiario', 'correspondente']
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_ver text := 'escritorio_id = (select public.current_escritorio_id()) and (processo_id is null and not (select public.tem_perfil(array[''correspondente''])) or public.pode_ver_processo(processo_id))';
  v_esc text := format('%s and (select public.tem_perfil(%L::text[]))', v_ver, p_escrever);
begin
  execute format('alter table public.%I enable row level security', p_tabela);
  execute format('create policy %I on public.%I for select to authenticated using ((%s) or (select public.is_platform_admin()))', p_tabela || '_select', p_tabela, v_ver);
  execute format('create policy %I on public.%I for insert to authenticated with check (%s)', p_tabela || '_insert', p_tabela, v_esc);
  execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', p_tabela || '_update', p_tabela, v_esc, v_esc);
  execute format('create policy %I on public.%I for delete to authenticated using (%s)', p_tabela || '_delete', p_tabela, v_esc);
end;
$$;

-- Gatilho padrão de updated_at.
create or replace function interno.updated_at(p_tabela text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', p_tabela || '_set_updated_at', p_tabela);
end;
$$;

-- =====================================================================
-- Clientes

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tipo text not null default 'PF' check (tipo in ('PF', 'PJ')),
  nome text not null,
  documento text,
  documento_digitos text generated always as (public.so_digitos(documento)) stored,
  rg text,
  data_nascimento date,
  profissao text,
  estado_civil text,
  email text,
  telefone text,
  whatsapp text,
  endereco jsonb not null default '{}',
  contatos jsonb not null default '[]',
  origem text,
  responsavel_id uuid references public.usuarios (id) on delete set null,
  status text not null default 'ativo' check (status in ('ativo', 'inativo', 'prospect')),
  portal_ativo boolean not null default false,
  portal_usuario_id uuid references auth.users (id) on delete set null,
  campos_extras jsonb not null default '{}',
  observacoes text,
  anonimizado_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clientes_escritorio_idx on public.clientes (escritorio_id);
create index clientes_documento_idx on public.clientes (escritorio_id, documento_digitos);
create index clientes_nome_trgm on public.clientes using gin (public.normalizar(nome) extensions.gin_trgm_ops);
select interno.updated_at('clientes');
select interno.rls_tenant('clientes');

-- =====================================================================
-- Captação: funis, etapas e leads (mesmo modelo do CRM do Veliora)

create table public.funis (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  nome text not null,
  padrao boolean not null default false,
  created_at timestamptz not null default now()
);
create index funis_escritorio_idx on public.funis (escritorio_id);
select interno.rls_tenant('funis', p_escrever => array['socio', 'advogado']);

create table public.funil_etapas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  funil_id uuid not null references public.funis (id) on delete cascade,
  nome text not null,
  posicao integer not null default 0,
  cor text,
  ganho boolean not null default false,
  perdido boolean not null default false
);
create index funil_etapas_funil_idx on public.funil_etapas (funil_id, posicao);
create index funil_etapas_escritorio_idx on public.funil_etapas (escritorio_id);
select interno.rls_tenant('funil_etapas', p_escrever => array['socio', 'advogado']);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  funil_id uuid references public.funis (id) on delete set null,
  etapa_id uuid references public.funil_etapas (id) on delete set null,
  nome text not null,
  email text,
  telefone text,
  area text,
  assunto text,
  urgencia text check (urgencia in ('baixa', 'media', 'alta')),
  origem text,
  valor_estimado numeric(14, 2),
  respostas_triagem jsonb,
  responsavel_id uuid references public.usuarios (id) on delete set null,
  cliente_id uuid references public.clientes (id) on delete set null,
  posicao integer not null default 0,
  perdido_motivo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_escritorio_idx on public.leads (escritorio_id, etapa_id, posicao);
select interno.updated_at('leads');
select interno.rls_tenant('leads');

-- =====================================================================
-- Processos e casos

create table public.processos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tipo text not null default 'judicial' check (tipo in ('judicial', 'administrativo', 'consultivo')),
  numero_cnj text,
  numero_digitos text generated always as (nullif(public.so_digitos(numero_cnj), '')) stored,
  protocolo text,
  titulo text,
  tribunal text,
  sistema text,
  orgao text,
  vara text,
  comarca text,
  uf char(2),
  instancia text,
  classe text,
  assunto text,
  area text,
  fase text,
  status text not null default 'ativo' check (status in ('ativo', 'suspenso', 'arquivado', 'encerrado')),
  valor_causa numeric(16, 2),
  data_distribuicao date,
  cliente_id uuid references public.clientes (id) on delete set null,
  polo_cliente text check (polo_cliente in ('ativo', 'passivo', 'terceiro', 'interessado')),
  parte_contraria text,
  responsavel_id uuid references public.usuarios (id) on delete set null,
  sigiloso boolean not null default false,
  segredo_justica boolean not null default false,
  risco text check (risco in ('provavel', 'possivel', 'remoto')),
  valor_provisao numeric(16, 2),
  resultado text check (resultado in ('procedente', 'parcialmente_procedente', 'improcedente', 'acordo', 'extinto', 'outro')),
  etiquetas text[] not null default '{}',
  campos_extras jsonb not null default '{}',
  monitorado boolean not null default true,
  ultima_sincronizacao timestamptz,
  ultima_movimentacao_em timestamptz,
  resumo_ia text,
  resumo_ia_em timestamptz,
  processo_pai_id uuid references public.processos (id) on delete set null,
  relacao_pai text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index processos_numero_unico on public.processos (escritorio_id, numero_digitos) where numero_digitos is not null;
create index processos_escritorio_idx on public.processos (escritorio_id, status);
create index processos_cliente_idx on public.processos (cliente_id);
create index processos_responsavel_idx on public.processos (responsavel_id);
create index processos_pai_idx on public.processos (processo_pai_id);
create index processos_busca_trgm on public.processos using gin (public.normalizar(coalesce(titulo, '') || ' ' || coalesce(parte_contraria, '') || ' ' || coalesce(numero_cnj, '')) extensions.gin_trgm_ops);
select interno.updated_at('processos');

-- Quem tem acesso extra a um processo (sigiloso ou correspondente).
create table public.processo_membros (
  processo_id uuid not null references public.processos (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  papel text not null default 'equipe' check (papel in ('equipe', 'correspondente')),
  created_at timestamptz not null default now(),
  primary key (processo_id, usuario_id)
);
create index processo_membros_usuario_idx on public.processo_membros (usuario_id);
create index processo_membros_escritorio_idx on public.processo_membros (escritorio_id);

-- Regra de sigilo: sócio vê tudo; equipe interna vê o que não é sigiloso;
-- processos sigilosos e correspondentes dependem de ser responsável ou membro.
create or replace function public.pode_ver_processo(p_processo_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_perfil text := public.current_perfil();
begin
  if p_processo_id is null or v_perfil is null then
    return false;
  end if;
  return exists (
    select 1 from public.processos p
    where p.id = p_processo_id
      and p.escritorio_id = public.current_escritorio_id()
      and (
        v_perfil = 'socio'
        or (v_perfil <> 'correspondente' and not p.sigiloso)
        or p.responsavel_id = v_uid
        or exists (select 1 from public.processo_membros m where m.processo_id = p.id and m.usuario_id = v_uid)
      )
  );
end;
$$;

alter table public.processos enable row level security;
create policy processos_select on public.processos for select to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and public.pode_ver_processo(id)) or (select public.is_platform_admin()));
create policy processos_insert on public.processos for insert to authenticated
  with check (escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado', 'estagiario'])));
create policy processos_update on public.processos for update to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and public.pode_ver_processo(id) and (select public.tem_perfil(array['socio', 'advogado', 'estagiario'])))
  with check (escritorio_id = (select public.current_escritorio_id()));
create policy processos_delete on public.processos for delete to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado'])));

alter table public.processo_membros enable row level security;
create policy processo_membros_select on public.processo_membros for select to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (usuario_id = (select auth.uid()) or public.pode_ver_processo(processo_id)));
create policy processo_membros_write on public.processo_membros for all to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado'])) and public.pode_ver_processo(processo_id))
  with check (escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado'])) and public.pode_ver_processo(processo_id));

-- Partes e envolvidos
create table public.processo_partes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid not null references public.processos (id) on delete cascade,
  nome text not null,
  documento text,
  documento_digitos text generated always as (nullif(public.so_digitos(documento), '')) stored,
  polo text not null check (polo in ('ativo', 'passivo', 'terceiro', 'interessado', 'perito', 'testemunha', 'advogado_contrario')),
  e_cliente boolean not null default false,
  cliente_id uuid references public.clientes (id) on delete set null,
  advogados jsonb not null default '[]',
  created_at timestamptz not null default now()
);
create index processo_partes_processo_idx on public.processo_partes (processo_id);
create index processo_partes_documento_idx on public.processo_partes (escritorio_id, documento_digitos);
create index processo_partes_cliente_idx on public.processo_partes (cliente_id);
select interno.rls_processo('processo_partes', array['socio', 'advogado', 'estagiario']);

-- Andamentos (movimentações) capturados dos tribunais ou lançados à mão
create table public.andamentos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid not null references public.processos (id) on delete cascade,
  data timestamptz not null,
  descricao text not null,
  texto_simples text,
  relevante boolean not null default false,
  fonte text not null default 'manual' check (fonte in ('manual', 'tribunal', 'publicacao', 'ia')),
  hash text,
  avisado_cliente_em timestamptz,
  created_at timestamptz not null default now()
);
create unique index andamentos_hash_unico on public.andamentos (processo_id, hash) where hash is not null;
create index andamentos_processo_idx on public.andamentos (processo_id, data desc);
create index andamentos_escritorio_idx on public.andamentos (escritorio_id, created_at desc);
select interno.rls_processo('andamentos', array['socio', 'advogado', 'estagiario']);

-- Monitoramentos: o que a captura diária vigia (OAB, CPF/CNPJ, nome)
create table public.monitoramentos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tipo text not null check (tipo in ('oab', 'documento', 'nome')),
  valor text not null,
  uf char(2),
  descricao text,
  usuario_id uuid references public.usuarios (id) on delete set null,
  cliente_id uuid references public.clientes (id) on delete cascade,
  ativo boolean not null default true,
  ultima_execucao timestamptz,
  created_at timestamptz not null default now(),
  unique (escritorio_id, tipo, valor, uf)
);
select interno.rls_tenant('monitoramentos', p_escrever => array['socio', 'advogado']);

-- Publicações e intimações
create table public.publicacoes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete set null,
  monitoramento_id uuid references public.monitoramentos (id) on delete set null,
  tipo text not null default 'publicacao' check (tipo in ('publicacao', 'intimacao', 'citacao', 'distribuicao')),
  diario text,
  tribunal text,
  numero_cnj text,
  data_disponibilizacao date,
  data_publicacao date,
  texto text not null,
  texto_simples text,
  urgencia text check (urgencia in ('baixa', 'media', 'alta', 'critica')),
  prazo_sugerido jsonb,
  status text not null default 'nova' check (status in ('nova', 'lida', 'tratada', 'arquivada')),
  atribuida_a uuid references public.usuarios (id) on delete set null,
  tratada_por uuid references public.usuarios (id) on delete set null,
  tratada_em timestamptz,
  hash text,
  created_at timestamptz not null default now()
);
create unique index publicacoes_hash_unico on public.publicacoes (escritorio_id, hash) where hash is not null;
create index publicacoes_caixa_idx on public.publicacoes (escritorio_id, status, data_disponibilizacao desc);
create index publicacoes_processo_idx on public.publicacoes (processo_id);
select interno.rls_processo('publicacoes', array['socio', 'advogado', 'estagiario']);
