-- Voratissa — financeiro do escritório: honorários, lançamentos, cobranças,
-- timesheet, valores judiciais (depósitos, alvarás, RPV, precatórios) e guias de custas.

-- Financeiro: sócio e financeiro escrevem; advogado consulta; estagiário e
-- correspondente não veem. Lançamentos ligados a processo seguem o sigilo dele.
create or replace function interno.rls_financeiro(
  p_tabela text,
  p_ler text[] default array['socio', 'financeiro', 'advogado'],
  p_escrever text[] default array['socio', 'financeiro']
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_base text := 'escritorio_id = (select public.current_escritorio_id()) and (processo_id is null or public.pode_ver_processo(processo_id))';
  v_ler text := format('%s and (select public.tem_perfil(%L::text[]))', v_base, p_ler);
  v_esc text := format('%s and (select public.tem_perfil(%L::text[]))', v_base, p_escrever);
begin
  execute format('alter table public.%I enable row level security', p_tabela);
  execute format('create policy %I on public.%I for select to authenticated using ((%s) or (select public.is_platform_admin()))', p_tabela || '_select', p_tabela, v_ler);
  execute format('create policy %I on public.%I for insert to authenticated with check (%s)', p_tabela || '_insert', p_tabela, v_esc);
  execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', p_tabela || '_update', p_tabela, v_esc, v_esc);
  execute format('create policy %I on public.%I for delete to authenticated using (%s)', p_tabela || '_delete', p_tabela, v_esc);
end;
$$;

create table public.contratos_honorarios (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete set null,
  documento_id uuid references public.documentos (id) on delete set null,
  descricao text not null,
  tipo text not null check (tipo in ('fixo', 'exito', 'mensal', 'hora', 'misto')),
  valor_fixo numeric(14, 2),
  parcelas integer default 1,
  percentual_exito numeric(5, 2),
  valor_mensal numeric(14, 2),
  dia_vencimento integer check (dia_vencimento between 1 and 28),
  valor_hora numeric(10, 2),
  inicio date not null default current_date,
  fim date,
  status text not null default 'ativo' check (status in ('rascunho', 'ativo', 'encerrado', 'cancelado')),
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contratos_cliente_idx on public.contratos_honorarios (cliente_id);
create index contratos_processo_idx on public.contratos_honorarios (processo_id);
create index contratos_escritorio_idx on public.contratos_honorarios (escritorio_id, status);
select interno.updated_at('contratos_honorarios');
select interno.rls_financeiro('contratos_honorarios', p_escrever => array['socio', 'financeiro', 'advogado']);

create table public.lancamentos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tipo text not null check (tipo in ('receita', 'despesa')),
  categoria text not null,
  descricao text not null,
  valor numeric(14, 2) not null check (valor >= 0),
  vencimento date not null,
  competencia date,
  pago_em date,
  valor_pago numeric(14, 2),
  status text not null default 'pendente' check (status in ('pendente', 'pago', 'atrasado', 'cancelado')),
  forma_pagamento text check (forma_pagamento in ('pix', 'boleto', 'cartao', 'transferencia', 'dinheiro', 'deposito_judicial', 'outro')),
  cliente_id uuid references public.clientes (id) on delete set null,
  processo_id uuid references public.processos (id) on delete set null,
  contrato_id uuid references public.contratos_honorarios (id) on delete set null,
  reembolsavel boolean not null default false,
  reembolsado_em date,
  parcela integer,
  total_parcelas integer,
  recorrente boolean not null default false,
  recorrencia_origem_id uuid references public.lancamentos (id) on delete set null,
  nfse_numero text,
  nfse_url text,
  conciliado boolean not null default false,
  extrato_ref text,
  socio_rateio jsonb,
  criado_por uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lancamentos_fluxo_idx on public.lancamentos (escritorio_id, tipo, status, vencimento);
create index lancamentos_cliente_idx on public.lancamentos (cliente_id);
create index lancamentos_processo_idx on public.lancamentos (processo_id);
create index lancamentos_contrato_idx on public.lancamentos (contrato_id);
select interno.updated_at('lancamentos');
select interno.rls_financeiro('lancamentos');

create or replace function interno.lancamentos_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.pago_em is not null and new.status in ('pendente', 'atrasado') then
    new.status := 'pago';
    new.valor_pago := coalesce(new.valor_pago, new.valor);
  elsif new.pago_em is null and new.status = 'pendente' and new.vencimento < current_date then
    new.status := 'atrasado';
  end if;
  return new;
end;
$$;
create trigger lancamentos_status before insert or update on public.lancamentos
  for each row execute function interno.lancamentos_status();

-- Cobranças geradas no gateway (Pix, boleto, cartão) para os clientes do escritório.
create table public.cobrancas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  lancamento_id uuid not null references public.lancamentos (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete set null,
  provedor text not null default 'mercado_pago' check (provedor in ('mercado_pago', 'stripe', 'asaas', 'manual')),
  provedor_id text,
  metodo text check (metodo in ('pix', 'boleto', 'cartao', 'link')),
  link text,
  pix_copia_cola text,
  boleto_linha_digitavel text,
  status text not null default 'pendente' check (status in ('pendente', 'paga', 'expirada', 'cancelada', 'falhou')),
  etapa_regua integer not null default 0,
  ultimo_lembrete_em timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index cobrancas_provedor_unico on public.cobrancas (provedor, provedor_id) where provedor_id is not null;
create index cobrancas_lancamento_idx on public.cobrancas (lancamento_id);
select interno.updated_at('cobrancas');
select interno.rls_financeiro('cobrancas');

-- Régua de cobrança do escritório (dias relativos ao vencimento).
create table public.regua_cobranca (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  dias_relativos integer not null,
  canal text not null default 'whatsapp' check (canal in ('whatsapp', 'email')),
  mensagem text not null,
  ativo boolean not null default true,
  unique (escritorio_id, dias_relativos, canal)
);
select interno.rls_tenant('regua_cobranca', p_ler => array['socio', 'financeiro'], p_escrever => array['socio', 'financeiro']);

-- Timesheet: cada um registra as próprias horas; sócio e financeiro veem todas.
create table public.timesheet (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade default auth.uid(),
  processo_id uuid references public.processos (id) on delete set null,
  cliente_id uuid references public.clientes (id) on delete set null,
  descricao text not null,
  inicio timestamptz not null,
  fim timestamptz,
  minutos integer generated always as (case when fim is null then null else greatest(0, (extract(epoch from (fim - inicio)) / 60)::integer) end) stored,
  faturavel boolean not null default true,
  valor_hora numeric(10, 2),
  lancamento_id uuid references public.lancamentos (id) on delete set null,
  created_at timestamptz not null default now()
);
create index timesheet_usuario_idx on public.timesheet (usuario_id, inicio desc);
create index timesheet_processo_idx on public.timesheet (processo_id);
create index timesheet_escritorio_idx on public.timesheet (escritorio_id, inicio desc);
alter table public.timesheet enable row level security;
create policy timesheet_select on public.timesheet for select to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (usuario_id = (select auth.uid()) or (select public.tem_perfil(array['socio', 'financeiro'])))) or (select public.is_platform_admin()));
create policy timesheet_insert on public.timesheet for insert to authenticated
  with check (escritorio_id = (select public.current_escritorio_id()) and usuario_id = (select auth.uid()));
create policy timesheet_update on public.timesheet for update to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (usuario_id = (select auth.uid()) or (select public.tem_perfil(array['socio', 'financeiro']))));
create policy timesheet_delete on public.timesheet for delete to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (usuario_id = (select auth.uid()) or (select public.tem_perfil(array['socio']))));

-- Valores judiciais: do depósito/condenação até o repasse ao cliente.
create table public.valores_judiciais (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid not null references public.processos (id) on delete cascade,
  cliente_id uuid references public.clientes (id) on delete set null,
  tipo text not null check (tipo in ('condenacao', 'deposito_judicial', 'alvara', 'rpv', 'precatorio', 'acordo')),
  etapa text not null default 'condenacao' check (etapa in ('condenacao', 'deposito', 'alvara_expedido', 'levantado', 'repassado')),
  valor numeric(16, 2) not null,
  ente_devedor text,
  ano_orcamento integer,
  posicao_fila text,
  previsao_pagamento date,
  data_deposito date,
  data_levantamento date,
  percentual_honorarios numeric(5, 2),
  honorarios_valor numeric(16, 2),
  custas_descontadas numeric(16, 2) not null default 0,
  valor_liquido_cliente numeric(16, 2) generated always as (greatest(0, valor - coalesce(honorarios_valor, 0) - custas_descontadas)) stored,
  repassado_em date,
  lancamento_honorarios_id uuid references public.lancamentos (id) on delete set null,
  prestacao_publicada_em timestamptz,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index valores_judiciais_processo_idx on public.valores_judiciais (processo_id);
create index valores_judiciais_etapa_idx on public.valores_judiciais (escritorio_id, etapa);
select interno.updated_at('valores_judiciais');
select interno.rls_financeiro('valores_judiciais', p_escrever => array['socio', 'financeiro', 'advogado']);

create or replace function interno.valores_honorarios()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.percentual_honorarios is not null and (tg_op = 'INSERT' or new.percentual_honorarios is distinct from old.percentual_honorarios or new.valor is distinct from old.valor) then
    new.honorarios_valor := round(new.valor * new.percentual_honorarios / 100, 2);
  end if;
  return new;
end;
$$;
create trigger valores_honorarios before insert or update on public.valores_judiciais
  for each row execute function interno.valores_honorarios();

create table public.guias_custas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid not null references public.processos (id) on delete cascade,
  tipo text not null,
  tribunal text,
  vencimento date,
  valor numeric(14, 2) not null,
  reembolsavel boolean not null default true,
  status text not null default 'gerada' check (status in ('gerada', 'a_pagar', 'paga', 'cancelada')),
  codigo_barras text,
  documento_id uuid references public.documentos (id) on delete set null,
  lancamento_id uuid references public.lancamentos (id) on delete set null,
  created_at timestamptz not null default now()
);
create index guias_processo_idx on public.guias_custas (processo_id);
select interno.rls_financeiro('guias_custas', p_ler => array['socio', 'financeiro', 'advogado', 'estagiario'], p_escrever => array['socio', 'financeiro', 'advogado', 'estagiario']);
