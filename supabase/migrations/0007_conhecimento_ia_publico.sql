-- Voratissa — conhecimento (teses, peças, jurisprudência), diligências e
-- correspondentes, metas, campos personalizados, IA (conversas e ações com
-- desfazer) e páginas públicas (agendamento online e formulário de triagem).

create table public.teses (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  titulo text not null,
  area text,
  fundamento text,
  descricao text,
  autor_id uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
select interno.updated_at('teses');
select interno.rls_tenant('teses', p_escrever => array['socio', 'advogado', 'estagiario']);

-- Peças e processos ligados a uma tese (a taxa de êxito sai daqui).
create table public.tese_usos (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tese_id uuid not null references public.teses (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  documento_id uuid references public.documentos (id) on delete set null,
  resultado text check (resultado in ('procedente', 'parcialmente_procedente', 'improcedente', 'acordo', 'pendente')),
  peca_vencedora boolean not null default false,
  created_at timestamptz not null default now()
);
create index tese_usos_tese_idx on public.tese_usos (tese_id);
create index tese_usos_processo_idx on public.tese_usos (processo_id);
select interno.rls_processo('tese_usos', array['socio', 'advogado', 'estagiario']);

create or replace view public.teses_resumo with (security_invoker = true) as
select t.id, t.escritorio_id, t.titulo, t.area, t.fundamento,
       count(u.id) filter (where u.resultado is not null and u.resultado <> 'pendente') as casos_decididos,
       round(100.0 * count(u.id) filter (where u.resultado in ('procedente', 'parcialmente_procedente', 'acordo'))
             / nullif(count(u.id) filter (where u.resultado is not null and u.resultado <> 'pendente'), 0), 0) as taxa_exito,
       count(u.id) filter (where u.peca_vencedora) as pecas_vencedoras
from public.teses t
left join public.tese_usos u on u.tese_id = t.id
group by t.id;

create table public.jurisprudencias (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  tribunal text not null,
  referencia text not null,
  ementa text not null,
  link text,
  tese_id uuid references public.teses (id) on delete set null,
  salva_por uuid references public.usuarios (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
select interno.rls_tenant('jurisprudencias', p_escrever => array['socio', 'advogado', 'estagiario']);

-- Correspondentes e diligências
create table public.correspondentes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid references public.usuarios (id) on delete set null,
  nome text not null,
  oab text,
  email text,
  telefone text,
  regioes text[] not null default '{}',
  avaliacao numeric(2, 1),
  diligencias_concluidas integer not null default 0,
  favorito boolean not null default false,
  created_at timestamptz not null default now()
);
select interno.rls_tenant('correspondentes', p_escrever => array['socio', 'advogado']);

create table public.diligencias (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  processo_id uuid references public.processos (id) on delete cascade,
  correspondente_id uuid references public.correspondentes (id) on delete set null,
  tipo text not null,
  comarca text not null,
  uf char(2),
  data_hora timestamptz,
  valor numeric(12, 2),
  reembolsavel boolean not null default true,
  instrucoes text,
  status text not null default 'ofertada' check (status in ('ofertada', 'aceita', 'em_execucao', 'concluida', 'cancelada')),
  comprovante_documento_id uuid references public.documentos (id) on delete set null,
  avaliacao integer check (avaliacao between 1 and 5),
  lancamento_id uuid references public.lancamentos (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index diligencias_escritorio_idx on public.diligencias (escritorio_id, status);
select interno.updated_at('diligencias');
select interno.rls_processo('diligencias', array['socio', 'advogado', 'estagiario', 'correspondente']);

-- Metas
create table public.metas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid references public.usuarios (id) on delete cascade,
  indicador text not null check (indicador in ('receita', 'novos_clientes', 'prazos_com_folga', 'horas_faturaveis', 'pecas', 'personalizado')),
  descricao text,
  periodo_inicio date not null,
  periodo_fim date not null,
  alvo numeric(14, 2) not null,
  created_at timestamptz not null default now()
);
select interno.rls_tenant('metas', p_escrever => array['socio']);

-- Campos personalizados por entidade e área
create table public.campos_personalizados (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  entidade text not null check (entidade in ('processo', 'cliente', 'lead', 'tarefa')),
  chave text not null,
  rotulo text not null,
  tipo text not null check (tipo in ('texto', 'numero', 'moeda', 'data', 'lista', 'sim_nao')),
  opcoes text[] not null default '{}',
  area text,
  obrigatorio boolean not null default false,
  posicao integer not null default 0,
  unique (escritorio_id, entidade, chave)
);
select interno.rls_tenant('campos_personalizados', p_escrever => array['socio']);

-- =====================================================================
-- IA: conversas e ações executadas (com dados para desfazer)

create table public.ia_conversas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade default auth.uid(),
  modo text not null check (modo in ('executora', 'suporte', 'autos')),
  processo_id uuid references public.processos (id) on delete cascade,
  titulo text,
  mensagens jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ia_conversas_usuario_idx on public.ia_conversas (usuario_id, updated_at desc);
select interno.updated_at('ia_conversas');
alter table public.ia_conversas enable row level security;
create policy ia_conversas_proprias on public.ia_conversas for all to authenticated
  using (usuario_id = (select auth.uid()) and escritorio_id = (select public.current_escritorio_id()))
  with check (usuario_id = (select auth.uid()) and escritorio_id = (select public.current_escritorio_id()));

create table public.ia_acoes (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid not null references public.usuarios (id) on delete cascade default auth.uid(),
  conversa_id uuid references public.ia_conversas (id) on delete set null,
  ferramenta text not null,
  descricao text not null,
  entrada jsonb not null default '{}',
  -- Como desfazer: tabela e id criados, ou valores anteriores.
  desfazer jsonb,
  status text not null default 'executada' check (status in ('proposta', 'executada', 'desfeita', 'falhou')),
  desfeita_em timestamptz,
  created_at timestamptz not null default now()
);
create index ia_acoes_usuario_idx on public.ia_acoes (usuario_id, created_at desc);
alter table public.ia_acoes enable row level security;
create policy ia_acoes_select on public.ia_acoes for select to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and (usuario_id = (select auth.uid()) or (select public.tem_perfil(array['socio']))));
create policy ia_acoes_write on public.ia_acoes for all to authenticated
  using (escritorio_id = (select public.current_escritorio_id()) and usuario_id = (select auth.uid()))
  with check (escritorio_id = (select public.current_escritorio_id()) and usuario_id = (select auth.uid()));

-- =====================================================================
-- Páginas públicas: agendamento online e formulário de triagem

create table public.paginas_publicas (
  id uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null references public.escritorios (id) on delete cascade,
  usuario_id uuid references public.usuarios (id) on delete cascade,
  tipo text not null check (tipo in ('agendamento', 'triagem')),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  titulo text not null,
  ativa boolean not null default true,
  -- agendamento: {tipos: [{nome, minutos, preco}], dias_semana: [1..5], inicio: '09:00', fim: '18:00', intervalo_minutos: 30}
  -- triagem: {perguntas: [{chave, rotulo, tipo, opcoes}]}
  config jsonb not null default '{}',
  created_at timestamptz not null default now()
);
select interno.rls_tenant('paginas_publicas', p_escrever => array['socio', 'advogado']);

create or replace function public.pagina_publica(p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'tipo', p.tipo, 'titulo', p.titulo, 'config', p.config,
    'escritorio', e.nome, 'logo_path', e.logo_path, 'cor_primaria', e.cor_primaria,
    'profissional', u.nome,
    'ocupados', case when p.tipo = 'agendamento' then coalesce((
      select jsonb_agg(jsonb_build_object('inicio', ev.inicio, 'fim', ev.fim))
      from public.eventos_agenda ev
      where ev.escritorio_id = p.escritorio_id
        and (p.usuario_id is null or ev.responsavel_id = p.usuario_id)
        and ev.status <> 'cancelado'
        and ev.inicio between now() and now() + interval '30 days'), '[]'::jsonb) end)
  from public.paginas_publicas p
  join public.escritorios e on e.id = p.escritorio_id
  left join public.usuarios u on u.id = p.usuario_id
  where p.slug = p_slug and p.ativa and e.status in ('trialing', 'active');
$$;

create or replace function public.agendar_publico(p_slug text, p_tipo text, p_inicio timestamptz, p_nome text, p_email text, p_telefone text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.paginas_publicas%rowtype;
  v_minutos int;
  v_funil uuid; v_etapa uuid; v_lead uuid; v_evento uuid;
begin
  select * into p from public.paginas_publicas where slug = p_slug and ativa and tipo = 'agendamento';
  if not found then raise exception 'página não encontrada'; end if;
  if coalesce(trim(p_nome), '') = '' or (coalesce(p_email, '') = '' and coalesce(p_telefone, '') = '') then
    raise exception 'nome e contato são obrigatórios';
  end if;
  if p_inicio < now() + interval '1 hour' or p_inicio > now() + interval '60 days' then
    raise exception 'horário indisponível';
  end if;
  -- Anti-abuso: no máximo 20 agendamentos por página por hora.
  if (select count(*) from public.eventos_agenda e where e.escritorio_id = p.escritorio_id and e.origem = 'agendamento_online' and e.created_at > now() - interval '1 hour') >= 20 then
    raise exception 'muitas solicitações, tente mais tarde';
  end if;
  select coalesce((t ->> 'minutos')::int, 30) into v_minutos from jsonb_array_elements(p.config -> 'tipos') t where t ->> 'nome' = p_tipo limit 1;
  v_minutos := coalesce(v_minutos, 30);
  if exists (select 1 from public.eventos_agenda e where e.escritorio_id = p.escritorio_id
             and (p.usuario_id is null or e.responsavel_id = p.usuario_id) and e.status <> 'cancelado'
             and tstzrange(e.inicio, coalesce(e.fim, e.inicio + interval '30 minutes')) && tstzrange(p_inicio, p_inicio + make_interval(mins => v_minutos))) then
    raise exception 'horário indisponível';
  end if;

  select f.id, fe.id into v_funil, v_etapa
  from public.funis f join public.funil_etapas fe on fe.funil_id = f.id
  where f.escritorio_id = p.escritorio_id and f.padrao order by fe.posicao limit 1;

  insert into public.leads (escritorio_id, funil_id, etapa_id, nome, email, telefone, assunto, origem, responsavel_id)
  values (p.escritorio_id, v_funil, v_etapa, left(p_nome, 120), left(p_email, 160), left(p_telefone, 40), p_tipo, 'agendamento_online', p.usuario_id)
  returning id into v_lead;

  insert into public.eventos_agenda (escritorio_id, tipo, titulo, descricao, inicio, fim, responsavel_id, origem, status)
  values (p.escritorio_id, 'reuniao', coalesce(p_tipo, 'Consulta') || ' · ' || left(p_nome, 120),
          'Agendado pela página pública. Contato: ' || coalesce(p_email, '') || ' ' || coalesce(p_telefone, ''),
          p_inicio, p_inicio + make_interval(mins => v_minutos), p.usuario_id, 'agendamento_online', 'confirmado')
  returning id into v_evento;

  insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
  values (p.escritorio_id, p.usuario_id, 'agendamento', 'Nova consulta agendada', left(p_nome, 120) || ' · ' || to_char(p_inicio at time zone 'America/Sao_Paulo', 'DD/MM HH24:MI'),
          jsonb_build_object('evento_id', v_evento, 'lead_id', v_lead));
  return v_evento;
end;
$$;

create or replace function public.enviar_triagem(p_slug text, p_nome text, p_email text, p_telefone text, p_respostas jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.paginas_publicas%rowtype;
  v_funil uuid; v_etapa uuid; v_lead uuid;
begin
  select * into p from public.paginas_publicas where slug = p_slug and ativa and tipo = 'triagem';
  if not found then raise exception 'página não encontrada'; end if;
  if coalesce(trim(p_nome), '') = '' then raise exception 'nome é obrigatório'; end if;
  if (select count(*) from public.leads l where l.escritorio_id = p.escritorio_id and l.origem = 'triagem' and l.created_at > now() - interval '1 hour') >= 30 then
    raise exception 'muitas solicitações, tente mais tarde';
  end if;
  if pg_column_size(p_respostas) > 20000 then raise exception 'respostas muito longas'; end if;

  select f.id, fe.id into v_funil, v_etapa
  from public.funis f join public.funil_etapas fe on fe.funil_id = f.id
  where f.escritorio_id = p.escritorio_id and f.padrao order by fe.posicao limit 1;

  insert into public.leads (escritorio_id, funil_id, etapa_id, nome, email, telefone, area, assunto, origem, respostas_triagem, responsavel_id)
  values (p.escritorio_id, v_funil, v_etapa, left(p_nome, 120), left(p_email, 160), left(p_telefone, 40),
          p_respostas ->> 'area', left(p_respostas ->> 'problema', 500), 'triagem', p_respostas, p.usuario_id)
  returning id into v_lead;

  insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
  values (p.escritorio_id, p.usuario_id, 'lead', 'Novo contato pelo formulário de triagem', left(p_nome, 120), jsonb_build_object('lead_id', v_lead));
  return v_lead;
end;
$$;

grant execute on function public.pagina_publica(text) to anon, authenticated;
grant execute on function public.agendar_publico(text, text, timestamptz, text, text, text) to anon, authenticated;
grant execute on function public.enviar_triagem(text, text, text, text, jsonb) to anon, authenticated;
