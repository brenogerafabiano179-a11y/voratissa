-- Voratissa — escritórios (tenants), usuários, convites e tabelas da plataforma
-- (assinaturas, notificações, auditoria, limite de requisições e uso de IA).

create table public.escritorios (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  slug text not null unique,
  cnpj text,
  email text,
  telefone text,
  cidade text,
  uf char(2),
  timezone text not null default 'America/Sao_Paulo',
  -- Plano: 3 portes × 3 níveis
  plano_porte text not null default 'pequeno' check (plano_porte in ('pequeno', 'medio', 'grande')),
  plano_nivel text not null default 'profissional' check (plano_nivel in ('essencial', 'profissional', 'avancado')),
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'inactive', 'suspended')),
  trial_ends_at timestamptz default (now() + interval '7 days'),
  -- White-label (portal do cliente)
  logo_path text,
  cor_primaria text default '#0F1B33',
  cor_destaque text default '#C9A14A',
  dominio_portal text,
  configuracoes jsonb not null default '{}',
  onboarding jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index escritorios_status_idx on public.escritorios (status);
create trigger escritorios_set_updated_at before update on public.escritorios
  for each row execute function public.set_updated_at();

create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  escritorio_id uuid references public.escritorios (id) on delete cascade,
  nome text not null default '',
  email text not null,
  perfil text not null default 'socio' check (perfil in ('socio', 'advogado', 'estagiario', 'financeiro', 'correspondente')),
  oab_numero text,
  oab_uf char(2),
  telefone text,
  avatar_path text,
  ativo boolean not null default true,
  is_platform_staff boolean not null default false,
  preferencias jsonb not null default '{}',
  privacidade_aceita_em timestamptz,
  privacidade_versao text,
  ultimo_acesso_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index usuarios_escritorio_idx on public.usuarios (escritorio_id);
create trigger usuarios_set_updated_at before update on public.usuarios
  for each row execute function public.set_updated_at();

-- Impede que alguém se promova: perfil, escritório, ativo e flag de staff só
-- mudam por sócio do escritório, staff da plataforma ou service role.
create or replace function interno.proteger_campos_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.role()) = 'service_role' or public.is_platform_admin() then
    return new;
  end if;
  if new.is_platform_staff is distinct from old.is_platform_staff
     or new.escritorio_id is distinct from old.escritorio_id then
    raise exception 'campo protegido';
  end if;
  if (new.perfil is distinct from old.perfil or new.ativo is distinct from old.ativo)
     and not (public.tem_perfil(array['socio']) and old.escritorio_id = public.current_escritorio_id()) then
    raise exception 'apenas sócios alteram perfil e acesso';
  end if;
  if new.perfil is distinct from old.perfil and old.id = (select auth.uid()) then
    raise exception 'não é possível alterar o próprio perfil';
  end if;
  return new;
end;
$$;

create trigger usuarios_proteger_campos before update on public.usuarios
  for each row execute function interno.proteger_campos_usuario();

alter table public.escritorios enable row level security;
alter table public.usuarios enable row level security;

create policy escritorios_select on public.escritorios for select to authenticated
  using (id = (select public.current_escritorio_id()) or (select public.is_platform_admin()));
create policy escritorios_update on public.escritorios for update to authenticated
  using ((id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()))
  with check ((id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()));
-- Escritórios nascem pelo cadastro (service role) ou pelo staff da plataforma.
create policy escritorios_insert on public.escritorios for insert to authenticated
  with check ((select public.is_platform_admin()));
create policy escritorios_delete on public.escritorios for delete to authenticated
  using ((select public.is_platform_admin()));

create policy usuarios_select on public.usuarios for select to authenticated
  using (id = (select auth.uid()) or escritorio_id = (select public.current_escritorio_id()) or (select public.is_platform_admin()));
create policy usuarios_update on public.usuarios for update to authenticated
  using (
    id = (select auth.uid())
    or (escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio'])))
    or (select public.is_platform_admin())
  );
create policy usuarios_delete on public.usuarios for delete to authenticated
  using ((select public.is_platform_admin()));

-- ---------------------------------------------------------------------
-- Convites de equipe: o sócio convida por e-mail; a Edge Function
-- "convidar-membro" cria o usuário no Auth e a linha em usuarios.

create table public.convites (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  email text not null,
  nome text,
  perfil text not null check (perfil in ('socio', 'advogado', 'estagiario', 'financeiro', 'correspondente')),
  convidado_por uuid references public.usuarios (id) on delete set null,
  status text not null default 'pendente' check (status in ('pendente', 'aceito', 'cancelado', 'expirado')),
  expira_em timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  unique (escritorio_id, email)
);
alter table public.convites enable row level security;
create policy convites_select on public.convites for select to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()));
create policy convites_write on public.convites for all to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()))
  with check ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()));

-- ---------------------------------------------------------------------
-- Assinatura do Voratissa (escrita só por webhooks com service role).

create table public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null unique references public.escritorios (id) on delete cascade,
  plano_porte text not null default 'pequeno' check (plano_porte in ('pequeno', 'medio', 'grande')),
  plano_nivel text not null default 'profissional' check (plano_nivel in ('essencial', 'profissional', 'avancado')),
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'canceled', 'incomplete')),
  provedor text check (provedor in ('stripe', 'mercado_pago')),
  provedor_cliente_id text,
  provedor_assinatura_id text,
  valor_mensal numeric(12, 2),
  periodo_atual_fim timestamptz,
  cancelar_no_fim_do_periodo boolean not null default false,
  cancelada_em timestamptz,
  motivo_cancelamento text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index assinaturas_provedor_idx on public.assinaturas (provedor_cliente_id);
create trigger assinaturas_set_updated_at before update on public.assinaturas
  for each row execute function public.set_updated_at();
alter table public.assinaturas enable row level security;
create policy assinaturas_select on public.assinaturas for select to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) or (select public.is_platform_admin()));
create policy assinaturas_admin on public.assinaturas for all to authenticated
  using ((select public.is_platform_admin())) with check ((select public.is_platform_admin()));

create table public.faturas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  provedor text,
  provedor_fatura_id text unique,
  valor numeric(12, 2) not null,
  status text not null check (status in ('aberta', 'paga', 'falhou', 'estornada')),
  vencimento date,
  pago_em timestamptz,
  url text,
  created_at timestamptz not null default now()
);
create index faturas_escritorio_idx on public.faturas (escritorio_id, created_at desc);
alter table public.faturas enable row level security;
create policy faturas_select on public.faturas for select to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'financeiro']))) or (select public.is_platform_admin()));

-- ---------------------------------------------------------------------

create table public.notificacoes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid references public.usuarios (id) on delete cascade,
  tipo text not null,
  titulo text not null,
  corpo text,
  link text,
  lida boolean not null default false,
  metadados jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index notificacoes_usuario_idx on public.notificacoes (usuario_id, lida, created_at desc);
create index notificacoes_escritorio_idx on public.notificacoes (escritorio_id);
alter table public.notificacoes enable row level security;
-- Cada um vê as suas e as gerais do escritório (usuario_id nulo).
create policy notificacoes_select on public.notificacoes for select to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (usuario_id is null or usuario_id = (select auth.uid())));
create policy notificacoes_update on public.notificacoes for update to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (usuario_id is null or usuario_id = (select auth.uid())));
create policy notificacoes_insert on public.notificacoes for insert to authenticated
  with check (escritorio_id = (select public.current_escritorio_id()));
alter publication supabase_realtime add table public.notificacoes;

-- Auditoria: só inserção; leitura por sócios e staff.
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid references public.escritorios (id) on delete set null,
  usuario_id uuid references public.usuarios (id) on delete set null,
  acao text not null,
  entidade text,
  entidade_id uuid,
  metadados jsonb not null default '{}',
  ip text,
  created_at timestamptz not null default now()
);
create index audit_logs_escritorio_idx on public.audit_logs (escritorio_id, created_at desc);
create index audit_logs_entidade_idx on public.audit_logs (entidade, entidade_id);
alter table public.audit_logs enable row level security;
create policy audit_logs_select on public.audit_logs for select to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()));
create policy audit_logs_insert on public.audit_logs for insert to authenticated
  with check (escritorio_id = (select public.current_escritorio_id()) and usuario_id = (select auth.uid()));

-- Limite de requisições das Edge Functions (escrita só via service role).
create table public.rate_limits (
  chave text primary key,
  contador integer not null default 0,
  janela_inicio timestamptz not null default now()
);
alter table public.rate_limits enable row level security;

create or replace function public.consumir_rate_limit(p_chave text, p_limite integer, p_janela_segundos integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contador integer;
begin
  insert into public.rate_limits as r (chave, contador, janela_inicio)
  values (p_chave, 1, now())
  on conflict (chave) do update
    set contador = case when r.janela_inicio < now() - make_interval(secs => p_janela_segundos) then 1 else r.contador + 1 end,
        janela_inicio = case when r.janela_inicio < now() - make_interval(secs => p_janela_segundos) then now() else r.janela_inicio end
  returning contador into v_contador;
  return v_contador <= p_limite;
end;
$$;
revoke all on function public.consumir_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consumir_rate_limit(text, integer, integer) to service_role;

-- Consumo de IA por escritório (custo e limite por plano).
create table public.uso_ia (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid references public.usuarios (id) on delete set null,
  recurso text not null,
  modelo text,
  tokens_entrada integer not null default 0,
  tokens_saida integer not null default 0,
  custo_usd numeric(12, 6) not null default 0,
  created_at timestamptz not null default now()
);
create index uso_ia_escritorio_idx on public.uso_ia (escritorio_id, created_at desc);
alter table public.uso_ia enable row level security;
create policy uso_ia_select on public.uso_ia for select to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio']))) or (select public.is_platform_admin()));
