-- Voratissa — calendário forense, motor de prazos, agenda, audiências, tarefas,
-- fluxos automáticos e comentários com menções.

-- =====================================================================
-- Calendário forense

create table public.feriados (
  id uuid primary key default gen_random_uuid(),
  data date not null,
  descricao text not null,
  -- nacional: vale para todos; forense: todos os tribunais; estadual/municipal: por UF/município;
  -- tribunal: padrão LIKE sobre o código do tribunal (ex.: 'TRF%'); escritorio: cadastrado pelo escritório.
  escopo text not null check (escopo in ('nacional', 'forense', 'estadual', 'municipal', 'tribunal', 'escritorio')),
  uf char(2),
  municipio text,
  tribunal text,
  escritorio_id uuid references public.escritorios (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index feriados_data_idx on public.feriados (data);
create unique index feriados_unico on public.feriados (data, escopo, coalesce(uf, ''), coalesce(municipio, ''), coalesce(tribunal, ''), coalesce(escritorio_id, '00000000-0000-0000-0000-000000000000'::uuid));

-- Suspensões de prazo (recesso, indisponibilidade de sistema, portarias).
create table public.suspensoes_prazo (
  id uuid primary key default gen_random_uuid(),
  inicio date not null,
  fim date not null,
  motivo text not null,
  uf char(2),
  tribunal text,
  escritorio_id uuid references public.escritorios (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (fim >= inicio)
);
create index suspensoes_periodo_idx on public.suspensoes_prazo (inicio, fim);

alter table public.feriados enable row level security;
alter table public.suspensoes_prazo enable row level security;
create policy feriados_select on public.feriados for select to authenticated
  using (escritorio_id is null or escritorio_id = (select public.current_escritorio_id()));
create policy feriados_write on public.feriados for all to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado']))) or (select public.is_platform_admin()))
  with check ((escritorio_id = (select public.current_escritorio_id()) and escopo = 'escritorio' and (select public.tem_perfil(array['socio', 'advogado']))) or (select public.is_platform_admin()));
create policy suspensoes_select on public.suspensoes_prazo for select to authenticated
  using (escritorio_id is null or escritorio_id = (select public.current_escritorio_id()));
create policy suspensoes_write on public.suspensoes_prazo for all to authenticated
  using ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado']))) or (select public.is_platform_admin()))
  with check ((escritorio_id = (select public.current_escritorio_id()) and (select public.tem_perfil(array['socio', 'advogado']))) or (select public.is_platform_admin()));

-- Domingo de Páscoa (algoritmo gregoriano anônimo).
create or replace function public.pascoa(p_ano integer)
returns date
language plpgsql
immutable
set search_path = ''
as $$
declare
  a int := p_ano % 19; b int := p_ano / 100; c int := p_ano % 100;
  d int := b / 4; e int := b % 4; f int := (b + 8) / 25; g int := (b - f + 1) / 3;
  h int := (19 * a + b - d - g + 15) % 30; i int := c / 4; k int := c % 4;
  l int := (32 + 2 * e + 2 * i - h - k) % 7; m int := (a + 11 * h + 22 * l) / 451;
  mes int := (h + l - 7 * m + 114) / 31; dia int := ((h + l - 7 * m + 114) % 31) + 1;
begin
  return make_date(p_ano, mes, dia);
end;
$$;

-- Gera os feriados nacionais, forenses e da Justiça Federal de um ano, e o recesso (CPC art. 220).
create or replace function interno.gerar_calendario(p_ano integer)
returns void
language plpgsql
set search_path = ''
as $$
declare
  p date := public.pascoa(p_ano);
begin
  insert into public.feriados (data, descricao, escopo, tribunal) values
    (make_date(p_ano, 1, 1), 'Confraternização Universal', 'nacional', null),
    (make_date(p_ano, 4, 21), 'Tiradentes', 'nacional', null),
    (make_date(p_ano, 5, 1), 'Dia do Trabalho', 'nacional', null),
    (make_date(p_ano, 9, 7), 'Independência do Brasil', 'nacional', null),
    (make_date(p_ano, 10, 12), 'Nossa Senhora Aparecida', 'nacional', null),
    (make_date(p_ano, 11, 2), 'Finados', 'nacional', null),
    (make_date(p_ano, 11, 15), 'Proclamação da República', 'nacional', null),
    (make_date(p_ano, 11, 20), 'Dia Nacional de Zumbi e da Consciência Negra', 'nacional', null),
    (make_date(p_ano, 12, 25), 'Natal', 'nacional', null),
    (p - 2, 'Sexta-feira da Paixão', 'nacional', null),
    (p - 48, 'Carnaval (segunda-feira)', 'forense', null),
    (p - 47, 'Carnaval (terça-feira)', 'forense', null),
    (p - 3, 'Quinta-feira Santa', 'forense', null),
    (p + 60, 'Corpus Christi', 'forense', null),
    (make_date(p_ano, 12, 8), 'Dia da Justiça', 'forense', null),
    (p - 4, 'Quarta-feira Santa (Lei 5.010/66)', 'tribunal', 'TRF%'),
    (make_date(p_ano, 8, 11), 'Criação dos cursos jurídicos (Lei 5.010/66)', 'tribunal', 'TRF%'),
    (make_date(p_ano, 11, 1), 'Todos os Santos (Lei 5.010/66)', 'tribunal', 'TRF%')
  on conflict do nothing;

  insert into public.suspensoes_prazo (inicio, fim, motivo)
  select make_date(p_ano, 12, 20), make_date(p_ano + 1, 1, 20), 'Recesso forense (CPC art. 220)'
  where not exists (select 1 from public.suspensoes_prazo s where s.inicio = make_date(p_ano, 12, 20) and s.escritorio_id is null and s.tribunal is null);
end;
$$;

select interno.gerar_calendario(a) from generate_series(2024, 2035) a;

-- Dia útil para um processo: não é fim de semana, feriado aplicável nem período suspenso.
create or replace function public.eh_dia_util(
  p_data date,
  p_uf text default null,
  p_tribunal text default null,
  p_municipio text default null,
  p_escritorio_id uuid default null
)
returns boolean
language sql
stable
set search_path = ''
as $$
  select extract(isodow from p_data) < 6
    and not exists (
      select 1 from public.feriados f
      where f.data = p_data
        and (
          f.escopo in ('nacional', 'forense')
          or (f.escopo = 'estadual' and f.uf = p_uf)
          or (f.escopo = 'municipal' and f.uf = p_uf and public.normalizar(f.municipio) = public.normalizar(p_municipio))
          or (f.escopo = 'tribunal' and p_tribunal is not null and upper(p_tribunal) like upper(f.tribunal))
          or (f.escopo = 'escritorio' and f.escritorio_id = p_escritorio_id)
        )
    )
    and not exists (
      select 1 from public.suspensoes_prazo s
      where p_data between s.inicio and s.fim
        and (s.escritorio_id is null or s.escritorio_id = p_escritorio_id)
        and (s.uf is null or s.uf = p_uf)
        and (s.tribunal is null or (p_tribunal is not null and upper(p_tribunal) like upper(s.tribunal)))
    );
$$;

create or replace function public.proximo_dia_util(p_data date, p_uf text default null, p_tribunal text default null, p_municipio text default null, p_escritorio_id uuid default null)
returns date
language plpgsql
stable
set search_path = ''
as $$
declare
  d date := p_data;
begin
  while not public.eh_dia_util(d, p_uf, p_tribunal, p_municipio, p_escritorio_id) loop
    d := d + 1;
  end loop;
  return d;
end;
$$;

-- Data de publicação no DJe: primeiro dia útil após a disponibilização (Lei 11.419/06, art. 4º, §3º).
create or replace function public.data_publicacao(p_disponibilizacao date, p_uf text default null, p_tribunal text default null, p_municipio text default null, p_escritorio_id uuid default null)
returns date
language sql
stable
set search_path = ''
as $$
  select public.proximo_dia_util(p_disponibilizacao + 1, p_uf, p_tribunal, p_municipio, p_escritorio_id);
$$;

-- Motor de prazos.
-- p_inicio = data da intimação/publicação (excluída da contagem, CPC art. 224).
-- 'uteis': conta só dias úteis (CPC art. 219, CLT art. 775, JEC).
-- 'corridos': conta todos os dias, mas pula os suspensos; se terminar em dia não útil, prorroga.
-- Em ambos, o início da contagem e o vencimento caem em dia útil (CPC art. 224, §§ 1º e 3º).
create or replace function public.calcular_prazo(
  p_inicio date,
  p_dias integer,
  p_contagem text default 'uteis',
  p_uf text default null,
  p_tribunal text default null,
  p_municipio text default null,
  p_escritorio_id uuid default null,
  p_dobro boolean default false
)
returns date
language plpgsql
stable
set search_path = ''
as $$
declare
  v_total int := case when p_dobro then p_dias * 2 else p_dias end;
  v_dia date := p_inicio;
  v_contados int := 0;
begin
  if p_inicio is null or p_dias is null or p_dias < 0 then
    return null;
  end if;
  if p_contagem not in ('uteis', 'corridos') then
    raise exception 'contagem inválida: %', p_contagem;
  end if;
  -- O primeiro dia da contagem é o primeiro dia útil seguinte ao início.
  v_dia := public.proximo_dia_util(p_inicio + 1, p_uf, p_tribunal, p_municipio, p_escritorio_id);
  if v_total = 0 then
    return v_dia;
  end if;
  v_contados := 1;
  while v_contados < v_total loop
    v_dia := v_dia + 1;
    if p_contagem = 'uteis' then
      if public.eh_dia_util(v_dia, p_uf, p_tribunal, p_municipio, p_escritorio_id) then
        v_contados := v_contados + 1;
      end if;
    else
      if not exists (
        select 1 from public.suspensoes_prazo s
        where v_dia between s.inicio and s.fim
          and (s.escritorio_id is null or s.escritorio_id = p_escritorio_id)
          and (s.uf is null or s.uf = p_uf)
          and (s.tribunal is null or (p_tribunal is not null and upper(p_tribunal) like upper(s.tribunal)))
      ) then
        v_contados := v_contados + 1;
      end if;
    end if;
  end loop;
  return public.proximo_dia_util(v_dia, p_uf, p_tribunal, p_municipio, p_escritorio_id);
end;
$$;

-- Dias úteis descontados num intervalo (para a tela "feriados descontados").
create or replace function public.dias_nao_uteis(p_de date, p_ate date, p_uf text default null, p_tribunal text default null, p_municipio text default null)
returns table (data date, motivo text)
language sql
stable
set search_path = ''
as $$
  select d::date,
    coalesce(
      (select f.descricao from public.feriados f where f.data = d::date
         and (f.escopo in ('nacional', 'forense') or (f.escopo = 'estadual' and f.uf = p_uf)
              or (f.escopo = 'municipal' and f.uf = p_uf and public.normalizar(f.municipio) = public.normalizar(p_municipio))
              or (f.escopo = 'tribunal' and p_tribunal is not null and upper(p_tribunal) like upper(f.tribunal))
              or (f.escopo = 'escritorio' and f.escritorio_id = (select public.current_escritorio_id())))
       limit 1),
      (select s.motivo from public.suspensoes_prazo s where d::date between s.inicio and s.fim
         and (s.escritorio_id is null or s.escritorio_id = (select public.current_escritorio_id()))
         and (s.uf is null or s.uf = p_uf)
         and (s.tribunal is null or (p_tribunal is not null and upper(p_tribunal) like upper(s.tribunal))) limit 1),
      'Fim de semana')
  from generate_series(p_de, p_ate, interval '1 day') d
  where not public.eh_dia_util(d::date, p_uf, p_tribunal, p_municipio, (select public.current_escritorio_id()));
$$;

-- =====================================================================
-- Prazos

create table public.prazos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  publicacao_id uuid references public.publicacoes (id) on delete set null,
  titulo text not null,
  descricao text,
  tipo text not null default 'fatal' check (tipo in ('fatal', 'interno', 'administrativo')),
  data_inicio date,
  dias integer,
  contagem text not null default 'uteis' check (contagem in ('uteis', 'corridos')),
  dobro boolean not null default false,
  data_fim date,
  data_interna date,
  fundamento text,
  calculado_automaticamente boolean not null default false,
  responsavel_id uuid references public.usuarios (id) on delete set null,
  status text not null default 'aberto' check (status in ('aberto', 'concluido', 'cancelado')),
  concluido_em timestamptz,
  concluido_por uuid references public.usuarios (id) on delete set null,
  escalonar_dias_antes integer not null default 1,
  alertas_enviados jsonb not null default '{}',
  criado_por uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index prazos_agenda_idx on public.prazos (escritorio_id, status, data_fim);
create index prazos_processo_idx on public.prazos (processo_id);
create index prazos_responsavel_idx on public.prazos (responsavel_id, status, data_fim);
select interno.updated_at('prazos');
select interno.rls_processo('prazos', array['socio', 'advogado', 'estagiario']);

-- Calcula data_fim (e o prazo interno, 2 dias úteis antes) a partir do processo.
create or replace function interno.prazos_calcular()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uf text; v_tribunal text; v_comarca text; v_d date; v_n int := 0;
begin
  if new.data_inicio is not null and new.dias is not null
     and (tg_op = 'INSERT' and new.data_fim is null
          or tg_op = 'UPDATE' and (new.data_inicio, new.dias, new.contagem, new.dobro) is distinct from (old.data_inicio, old.dias, old.contagem, old.dobro)) then
    select p.uf, p.tribunal, p.comarca into v_uf, v_tribunal, v_comarca from public.processos p where p.id = new.processo_id;
    new.data_fim := public.calcular_prazo(new.data_inicio, new.dias, new.contagem, v_uf, v_tribunal, v_comarca, new.escritorio_id, new.dobro);
    new.calculado_automaticamente := true;
  end if;
  if new.data_fim is not null and (new.data_interna is null or tg_op = 'UPDATE' and new.data_fim is distinct from old.data_fim) then
    select p.uf, p.tribunal, p.comarca into v_uf, v_tribunal, v_comarca from public.processos p where p.id = new.processo_id;
    v_d := new.data_fim;
    while v_n < 2 and v_d > coalesce(new.data_inicio, new.data_fim - 30) loop
      v_d := v_d - 1;
      if public.eh_dia_util(v_d, v_uf, v_tribunal, v_comarca, new.escritorio_id) then v_n := v_n + 1; end if;
    end loop;
    new.data_interna := greatest(v_d, coalesce(new.data_inicio, v_d));
  end if;
  if new.status = 'concluido' and new.concluido_em is null then
    new.concluido_em := now();
    new.concluido_por := (select auth.uid());
  end if;
  return new;
end;
$$;
create trigger prazos_calcular before insert or update on public.prazos
  for each row execute function interno.prazos_calcular();

-- =====================================================================
-- Agenda e audiências

create table public.eventos_agenda (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tipo text not null default 'compromisso' check (tipo in ('audiencia', 'reuniao', 'pericia', 'compromisso', 'diligencia')),
  titulo text not null,
  descricao text,
  inicio timestamptz not null,
  fim timestamptz,
  dia_inteiro boolean not null default false,
  local text,
  link text,
  processo_id uuid references public.processos (id) on delete cascade,
  cliente_id uuid references public.clientes (id) on delete set null,
  responsavel_id uuid references public.usuarios (id) on delete set null,
  participantes uuid[] not null default '{}',
  google_event_id text,
  origem text not null default 'manual' check (origem in ('manual', 'agendamento_online', 'google', 'ia')),
  status text not null default 'confirmado' check (status in ('confirmado', 'pendente', 'cancelado', 'realizado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index eventos_agenda_periodo_idx on public.eventos_agenda (escritorio_id, inicio);
create index eventos_agenda_processo_idx on public.eventos_agenda (processo_id);
select interno.updated_at('eventos_agenda');
select interno.rls_processo('eventos_agenda', array['socio', 'advogado', 'estagiario', 'financeiro']);

create table public.audiencias (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid not null references public.processos (id) on delete cascade,
  evento_id uuid references public.eventos_agenda (id) on delete set null,
  tipo text not null,
  modalidade text not null default 'presencial' check (modalidade in ('presencial', 'virtual', 'hibrida')),
  data_hora timestamptz not null,
  local text,
  link text,
  roteiro jsonb not null default '[]',
  preparacao jsonb not null default '[]',
  testemunhas jsonb not null default '[]',
  ata text,
  resultado text,
  gravacao_path text,
  status text not null default 'agendada' check (status in ('agendada', 'realizada', 'redesignada', 'cancelada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index audiencias_processo_idx on public.audiencias (processo_id);
create index audiencias_pauta_idx on public.audiencias (escritorio_id, data_hora);
select interno.updated_at('audiencias');
select interno.rls_processo('audiencias');

-- =====================================================================
-- Tarefas e fluxos automáticos

create table public.tarefas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  titulo text not null,
  descricao text,
  status text not null default 'a_fazer' check (status in ('a_fazer', 'em_andamento', 'revisao', 'concluida', 'cancelada')),
  prioridade text not null default 'media' check (prioridade in ('baixa', 'media', 'alta', 'urgente')),
  responsavel_id uuid references public.usuarios (id) on delete set null,
  prazo date,
  processo_id uuid references public.processos (id) on delete cascade,
  cliente_id uuid references public.clientes (id) on delete set null,
  prazo_id uuid references public.prazos (id) on delete set null,
  checklist jsonb not null default '[]',
  posicao integer not null default 0,
  recorrencia text,
  origem text not null default 'manual' check (origem in ('manual', 'fluxo', 'ia', 'reuniao', 'publicacao')),
  concluida_em timestamptz,
  criado_por uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tarefas_quadro_idx on public.tarefas (escritorio_id, status, posicao);
create index tarefas_responsavel_idx on public.tarefas (responsavel_id, status);
create index tarefas_processo_idx on public.tarefas (processo_id);
select interno.updated_at('tarefas');
select interno.rls_processo('tarefas', array['socio', 'advogado', 'estagiario', 'financeiro', 'correspondente']);

create table public.fluxos_automaticos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  nome text not null,
  -- ex.: publicacao_classificada, andamento_capturado, prazo_criado, processo_criado, lead_ganho
  gatilho text not null,
  condicoes jsonb not null default '{}',
  -- lista de ações: [{tipo: 'criar_tarefa', titulo, dias, responsavel}, {tipo: 'avisar_cliente', modelo}, ...]
  acoes jsonb not null default '[]',
  ativo boolean not null default true,
  execucoes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select interno.updated_at('fluxos_automaticos');
select interno.rls_tenant('fluxos_automaticos', p_escrever => array['socio', 'advogado']);

-- =====================================================================
-- Comentários com menções (processo, tarefa, documento, cliente)

create table public.comentarios (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  entidade text not null check (entidade in ('processo', 'tarefa', 'documento', 'cliente', 'publicacao')),
  entidade_id uuid not null,
  processo_id uuid references public.processos (id) on delete cascade,
  autor_id uuid not null references public.usuarios (id) on delete cascade default auth.uid(),
  texto text not null,
  mencoes uuid[] not null default '{}',
  editado_em timestamptz,
  created_at timestamptz not null default now()
);
create index comentarios_entidade_idx on public.comentarios (entidade, entidade_id, created_at);
create index comentarios_escritorio_idx on public.comentarios (escritorio_id);
select interno.rls_processo('comentarios', array['socio', 'advogado', 'estagiario', 'financeiro', 'correspondente']);

-- Cada menção gera uma notificação para a pessoa mencionada.
create or replace function interno.comentarios_notificar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
  select new.escritorio_id, m, 'mencao',
         coalesce((select u.nome from public.usuarios u where u.id = new.autor_id), 'Alguém') || ' mencionou você',
         left(new.texto, 240),
         jsonb_build_object('entidade', new.entidade, 'entidade_id', new.entidade_id, 'comentario_id', new.id)
  from unnest(new.mencoes) m
  where m <> new.autor_id
    and exists (select 1 from public.usuarios u where u.id = m and u.escritorio_id = new.escritorio_id);
  return new;
end;
$$;
create trigger comentarios_notificar after insert on public.comentarios
  for each row execute function interno.comentarios_notificar();
