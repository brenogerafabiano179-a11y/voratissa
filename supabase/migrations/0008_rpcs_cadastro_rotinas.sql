-- Voratissa — cadastro do teste grátis, convites, painel inicial, busca global,
-- conflito de interesses, auditoria, LGPD, ingestão de andamentos/publicações,
-- painel interno Growthfy e rotinas agendadas (pg_cron).

-- =====================================================================
-- Cadastro do teste grátis (7 dias, sem cartão). Só a Edge Function "cadastro"
-- (service role) chama, depois de validar os dados e aplicar o limite de requisições.

create or replace function public.criar_escritorio_teste(
  p_user_id uuid,
  p_nome_escritorio text,
  p_nome text,
  p_email text,
  p_telefone text default null,
  p_oab_numero text default null,
  p_oab_uf text default null,
  p_porte text default 'pequeno',
  p_politica_versao text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_escritorio uuid;
  v_funil uuid;
  v_slug text;
begin
  if p_porte not in ('pequeno', 'medio', 'grande') then
    raise exception 'porte inválido';
  end if;
  if exists (select 1 from public.usuarios where id = p_user_id) then
    raise exception 'usuário já pertence a um escritório';
  end if;

  v_slug := trim(both '-' from lower(regexp_replace(public.normalizar(p_nome_escritorio), '[^a-z0-9]+', '-', 'g'))) || '-' || substr(gen_random_uuid()::text, 1, 6);

  insert into public.escritorios (nome, slug, email, telefone, uf, plano_porte, plano_nivel, status, trial_ends_at)
  values (p_nome_escritorio, v_slug, p_email, nullif(p_telefone, ''), upper(nullif(p_oab_uf, '')), p_porte, 'profissional', 'trialing', now() + interval '7 days')
  returning id into v_escritorio;

  insert into public.usuarios (id, escritorio_id, nome, email, perfil, oab_numero, oab_uf, telefone, privacidade_aceita_em, privacidade_versao)
  values (p_user_id, v_escritorio, p_nome, p_email, 'socio', nullif(p_oab_numero, ''), upper(nullif(p_oab_uf, '')), nullif(p_telefone, ''),
          case when p_politica_versao is null then null else now() end, p_politica_versao);

  insert into public.assinaturas (escritorio_id, plano_porte, plano_nivel, status)
  values (v_escritorio, p_porte, 'profissional', 'trialing');

  -- Funil de captação padrão
  insert into public.funis (escritorio_id, nome, padrao) values (v_escritorio, 'Captação de clientes', true) returning id into v_funil;
  insert into public.funil_etapas (escritorio_id, funil_id, nome, posicao, cor, ganho, perdido) values
    (v_escritorio, v_funil, 'Novo contato', 0, '#345F98', false, false),
    (v_escritorio, v_funil, 'Atendimento', 1, '#C9A14A', false, false),
    (v_escritorio, v_funil, 'Proposta', 2, '#B87924', false, false),
    (v_escritorio, v_funil, 'Contrato assinado', 3, '#2E8B67', true, false),
    (v_escritorio, v_funil, 'Perdido', 4, '#C34B4B', false, true);

  -- Régua de cobrança padrão
  insert into public.regua_cobranca (escritorio_id, dias_relativos, canal, mensagem) values
    (v_escritorio, -3, 'whatsapp', 'Olá, {{cliente.nome}}! Seus honorários de {{valor}} vencem em {{vencimento}}. Segue o link para pagamento: {{link}}'),
    (v_escritorio, 0, 'whatsapp', 'Olá, {{cliente.nome}}! Hoje é o vencimento dos honorários de {{valor}}. Link: {{link}}'),
    (v_escritorio, 3, 'whatsapp', 'Olá, {{cliente.nome}}. Não identificamos o pagamento de {{valor}}, vencido em {{vencimento}}. Link atualizado: {{link}}');

  -- Monitoramento da OAB informada (a captura diária importa a carteira)
  if nullif(p_oab_numero, '') is not null and nullif(p_oab_uf, '') is not null then
    insert into public.monitoramentos (escritorio_id, tipo, valor, uf, descricao, usuario_id)
    values (v_escritorio, 'oab', public.so_digitos(p_oab_numero), upper(p_oab_uf), 'OAB de ' || p_nome, p_user_id);
  end if;

  update public.escritorios set onboarding = jsonb_build_object('importar_oab', p_oab_numero is not null, 'equipe', false, 'whatsapp', false, 'regua', false, 'portal', false, 'fluxo', false)
  where id = v_escritorio;

  return v_escritorio;
end;
$$;
revoke all on function public.criar_escritorio_teste(uuid, text, text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.criar_escritorio_teste(uuid, text, text, text, text, text, text, text, text) to service_role;

-- Liga um usuário convidado ao escritório (chamado pela Edge Function "convidar-membro").
create or replace function public.vincular_convite(p_user_id uuid, p_convite_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  c public.convites%rowtype;
begin
  select * into c from public.convites where id = p_convite_id and status = 'pendente' and expira_em > now();
  if not found then raise exception 'convite inválido ou expirado'; end if;
  insert into public.usuarios (id, escritorio_id, nome, email, perfil)
  values (p_user_id, c.escritorio_id, coalesce(c.nome, ''), c.email, c.perfil)
  on conflict (id) do update set escritorio_id = excluded.escritorio_id, perfil = excluded.perfil, ativo = true
  where public.usuarios.escritorio_id is null or public.usuarios.escritorio_id = excluded.escritorio_id;
  update public.convites set status = 'aceito' where id = p_convite_id;
  update public.escritorios set onboarding = onboarding || '{"equipe": true}' where id = c.escritorio_id;
end;
$$;
revoke all on function public.vincular_convite(uuid, uuid) from public, anon, authenticated;
grant execute on function public.vincular_convite(uuid, uuid) to service_role;

-- =====================================================================
-- Painel inicial (KPIs da tela Início). Roda com as permissões de quem chama.

create or replace function public.painel_inicio()
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_esc uuid := public.current_escritorio_id();
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  v_res jsonb;
begin
  if v_esc is null then return null; end if;
  select jsonb_build_object(
    'prazos_fatais_7_dias', (select count(*) from public.prazos p where p.status = 'aberto' and p.tipo = 'fatal' and p.data_fim between v_hoje and v_hoje + 7),
    'prazos_vencidos', (select count(*) from public.prazos p where p.status = 'aberto' and p.data_fim < v_hoje),
    'publicacoes_nao_lidas', (select count(*) from public.publicacoes p where p.status = 'nova'),
    'publicacoes_urgentes', (select count(*) from public.publicacoes p where p.status = 'nova' and p.urgencia in ('alta', 'critica')),
    'audiencias_semana', (select count(*) from public.audiencias a where a.status = 'agendada' and a.data_hora::date between v_hoje and v_hoje + 7),
    'recebido_mes', (select coalesce(sum(coalesce(l.valor_pago, l.valor)), 0) from public.lancamentos l where l.tipo = 'receita' and l.status = 'pago' and date_trunc('month', l.pago_em) = date_trunc('month', v_hoje::timestamp)),
    'honorarios_em_atraso', (select coalesce(sum(l.valor), 0) from public.lancamentos l where l.tipo = 'receita' and l.status = 'atrasado'),
    'cobrancas_em_atraso', (select count(*) from public.lancamentos l where l.tipo = 'receita' and l.status = 'atrasado'),
    'processos_ativos', (select count(*) from public.processos p where p.status = 'ativo'),
    'agenda_hoje', coalesce((select jsonb_agg(x order by x ->> 'inicio') from (
        select jsonb_build_object('id', e.id, 'tipo', e.tipo, 'titulo', e.titulo, 'inicio', e.inicio, 'status', e.status) x
        from public.eventos_agenda e where (e.inicio at time zone 'America/Sao_Paulo')::date = v_hoje and e.status <> 'cancelado'
        union all
        select jsonb_build_object('id', p.id, 'tipo', 'prazo', 'titulo', p.titulo, 'inicio', p.data_fim, 'status', p.status)
        from public.prazos p where p.data_fim = v_hoje and p.status = 'aberto') s), '[]'::jsonb),
    'receita_6_meses', coalesce((select jsonb_agg(jsonb_build_object('mes', to_char(m, 'YYYY-MM'), 'valor', coalesce(v, 0)) order by m) from (
        select gs::date m, (select sum(coalesce(l.valor_pago, l.valor)) from public.lancamentos l
                            where l.tipo = 'receita' and l.status = 'pago' and date_trunc('month', l.pago_em) = gs) v
        from generate_series(date_trunc('month', v_hoje::timestamp) - interval '5 months', date_trunc('month', v_hoje::timestamp), interval '1 month') gs) r), '[]'::jsonb),
    'onboarding', (select e.onboarding from public.escritorios e where e.id = v_esc)
  ) into v_res;
  return v_res;
end;
$$;

-- Busca global (Ctrl+K). Respeita RLS por ser security invoker.
create or replace function public.busca_global(p_termo text, p_limite integer default 20)
returns table (tipo text, id uuid, titulo text, subtitulo text)
language sql
stable
set search_path = ''
as $$
  with q as (select public.normalizar(trim(p_termo)) t, nullif(public.so_digitos(p_termo), '') d)
  (select 'processo', p.id, coalesce(p.numero_cnj, p.protocolo, p.titulo), coalesce(p.titulo, '') || coalesce(' × ' || p.parte_contraria, '')
   from public.processos p, q
   where length(q.t) >= 2 and (public.normalizar(coalesce(p.titulo, '') || ' ' || coalesce(p.parte_contraria, '') || ' ' || coalesce(p.numero_cnj, '')) like '%' || q.t || '%'
          or (q.d is not null and length(q.d) >= 4 and p.numero_digitos like '%' || q.d || '%'))
   limit p_limite)
  union all
  (select 'cliente', c.id, c.nome, coalesce(c.documento, c.email, '')
   from public.clientes c, q
   where length(q.t) >= 2 and (public.normalizar(c.nome) like '%' || q.t || '%' or (q.d is not null and length(q.d) >= 4 and c.documento_digitos like '%' || q.d || '%'))
   limit p_limite)
  union all
  (select 'documento', d.id, d.nome, coalesce(d.pasta, '')
   from public.documentos d, q
   where length(q.t) >= 3 and d.busca @@ plainto_tsquery('portuguese', p_termo)
   limit p_limite);
$$;

-- Conflito de interesses: o documento ou nome já aparece como cliente ou parte contrária?
create or replace function public.verificar_conflito(p_documento text default null, p_nome text default null)
returns table (origem text, nome text, processo_id uuid, numero_cnj text, polo text)
language sql
stable
security definer
set search_path = ''
as $$
  select 'parte_contraria', pp.nome, pp.processo_id, p.numero_cnj, pp.polo
  from public.processo_partes pp join public.processos p on p.id = pp.processo_id
  where pp.escritorio_id = public.current_escritorio_id() and not pp.e_cliente
    and ((nullif(public.so_digitos(p_documento), '') is not null and pp.documento_digitos = public.so_digitos(p_documento))
         or (length(coalesce(p_nome, '')) >= 5 and public.normalizar(pp.nome) = public.normalizar(p_nome)))
  union all
  select 'cliente', c.nome, null, null, null
  from public.clientes c
  where c.escritorio_id = public.current_escritorio_id()
    and ((nullif(public.so_digitos(p_documento), '') is not null and c.documento_digitos = public.so_digitos(p_documento))
         or (length(coalesce(p_nome, '')) >= 5 and public.normalizar(c.nome) = public.normalizar(p_nome)));
$$;

-- =====================================================================
-- Auditoria e sigilo

create or replace function public.registrar_acesso_processo(p_processo_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.pode_ver_processo(p_processo_id) then
    raise exception 'sem acesso';
  end if;
  -- Um registro por usuário/processo a cada 30 minutos.
  if not exists (select 1 from public.audit_logs a where a.entidade = 'processo' and a.entidade_id = p_processo_id
                 and a.usuario_id = (select auth.uid()) and a.acao = 'processo.visualizado' and a.created_at > now() - interval '30 minutes') then
    insert into public.audit_logs (escritorio_id, usuario_id, acao, entidade, entidade_id)
    values (public.current_escritorio_id(), (select auth.uid()), 'processo.visualizado', 'processo', p_processo_id);
  end if;
end;
$$;

create or replace function interno.auditar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_linha jsonb := to_jsonb(coalesce(new, old));
begin
  insert into public.audit_logs (escritorio_id, usuario_id, acao, entidade, entidade_id, metadados)
  values ((v_linha ->> 'escritorio_id')::uuid,
          (select u.id from public.usuarios u where u.id = (select auth.uid())),
          tg_table_name || '.' || lower(tg_op), tg_table_name, (v_linha ->> 'id')::uuid,
          case when tg_op = 'UPDATE' then jsonb_build_object('antes', to_jsonb(old) - 'updated_at', 'depois', to_jsonb(new) - 'updated_at')
               else jsonb_build_object('linha', v_linha) end);
  return coalesce(new, old);
end;
$$;
create trigger processos_auditar after delete on public.processos for each row execute function interno.auditar();
create trigger clientes_auditar after delete on public.clientes for each row execute function interno.auditar();
create trigger documentos_auditar after delete on public.documentos for each row execute function interno.auditar();
create trigger lancamentos_auditar after update or delete on public.lancamentos for each row execute function interno.auditar();
create trigger usuarios_auditar after update of perfil, ativo on public.usuarios for each row execute function interno.auditar();
create trigger processo_membros_auditar after insert or delete on public.processo_membros for each row execute function interno.auditar();

-- LGPD: anonimiza um cliente mantendo o histórico processual (mesma ideia do Veliora 0022).
create or replace function public.anonimizar_cliente(p_cliente_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.tem_perfil(array['socio']) then raise exception 'apenas sócios'; end if;
  update public.clientes
     set nome = 'Cliente anonimizado', documento = null, rg = null, data_nascimento = null, email = null, telefone = null,
         whatsapp = null, endereco = '{}', contatos = '[]', observacoes = null, campos_extras = '{}', portal_ativo = false,
         anonimizado_em = now()
   where id = p_cliente_id and escritorio_id = public.current_escritorio_id();
  if not found then raise exception 'cliente não encontrado'; end if;
  insert into public.audit_logs (escritorio_id, usuario_id, acao, entidade, entidade_id)
  values (public.current_escritorio_id(), (select auth.uid()), 'cliente.anonimizado', 'cliente', p_cliente_id);
end;
$$;

-- =====================================================================
-- Ingestão da captura dos tribunais (chamada pela Edge Function com service role,
-- independente de qual API de tribunais for contratada).

create or replace function public.ingerir_andamentos(p_processo_id uuid, p_itens jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_proc public.processos%rowtype;
  v_novos integer := 0;
  v_item jsonb;
begin
  select * into v_proc from public.processos where id = p_processo_id;
  if not found then raise exception 'processo não encontrado'; end if;
  for v_item in select * from jsonb_array_elements(p_itens) loop
    insert into public.andamentos (escritorio_id, processo_id, data, descricao, fonte, hash)
    values (v_proc.escritorio_id, v_proc.id, (v_item ->> 'data')::timestamptz, v_item ->> 'descricao', 'tribunal',
            encode(extensions.digest((v_item ->> 'data') || '|' || (v_item ->> 'descricao'), 'sha256'), 'hex'))
    on conflict (processo_id, hash) where hash is not null do nothing;
    if found then v_novos := v_novos + 1; end if;
  end loop;
  update public.processos
     set ultima_sincronizacao = now(),
         ultima_movimentacao_em = coalesce((select max(a.data) from public.andamentos a where a.processo_id = v_proc.id), ultima_movimentacao_em)
   where id = v_proc.id;
  if v_novos > 0 then
    insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
    values (v_proc.escritorio_id, v_proc.responsavel_id, 'andamento',
            v_novos || case when v_novos = 1 then ' nova movimentação' else ' novas movimentações' end,
            coalesce(v_proc.numero_cnj, v_proc.titulo), jsonb_build_object('processo_id', v_proc.id));
  end if;
  return v_novos;
end;
$$;

create or replace function public.ingerir_publicacao(p_escritorio_id uuid, p_dados jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_processo uuid;
  v_resp uuid;
  v_cnj text := p_dados ->> 'numero_cnj';
begin
  select p.id, p.responsavel_id into v_processo, v_resp from public.processos p
  where p.escritorio_id = p_escritorio_id and p.numero_digitos = nullif(public.so_digitos(v_cnj), '');

  insert into public.publicacoes (escritorio_id, processo_id, monitoramento_id, tipo, diario, tribunal, numero_cnj,
                                  data_disponibilizacao, data_publicacao, texto, atribuida_a, hash)
  values (p_escritorio_id, v_processo, nullif(p_dados ->> 'monitoramento_id', '')::uuid, coalesce(p_dados ->> 'tipo', 'publicacao'),
          p_dados ->> 'diario', p_dados ->> 'tribunal', v_cnj,
          (p_dados ->> 'data_disponibilizacao')::date,
          coalesce((p_dados ->> 'data_publicacao')::date,
                   public.data_publicacao((p_dados ->> 'data_disponibilizacao')::date, null, p_dados ->> 'tribunal', null, p_escritorio_id)),
          p_dados ->> 'texto', v_resp,
          encode(extensions.digest(coalesce(v_cnj, '') || '|' || coalesce(p_dados ->> 'data_disponibilizacao', '') || '|' || (p_dados ->> 'texto'), 'sha256'), 'hex'))
  on conflict (escritorio_id, hash) where hash is not null do nothing
  returning id into v_id;

  if v_id is not null then
    insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
    values (p_escritorio_id, v_resp, 'publicacao', 'Nova publicação' || coalesce(' · ' || v_cnj, ''), left(p_dados ->> 'texto', 200),
            jsonb_build_object('publicacao_id', v_id, 'processo_id', v_processo));
  end if;
  return v_id;
end;
$$;
revoke all on function public.ingerir_andamentos(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.ingerir_publicacao(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.ingerir_andamentos(uuid, jsonb) to service_role;
grant execute on function public.ingerir_publicacao(uuid, jsonb) to service_role;

-- =====================================================================
-- Painel interno Growthfy

create or replace function public.painel_growthfy()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_platform_admin() then raise exception 'acesso restrito'; end if;
  return jsonb_build_object(
    'mrr', (select coalesce(sum(a.valor_mensal), 0) from public.assinaturas a where a.status = 'active'),
    'pagantes', (select count(*) from public.assinaturas a where a.status = 'active'),
    'em_teste', (select count(*) from public.escritorios e where e.status = 'trialing'),
    'inadimplentes', (select count(*) from public.assinaturas a where a.status = 'past_due'),
    'cancelados_30d', (select count(*) from public.assinaturas a where a.cancelada_em > now() - interval '30 days'),
    'por_plano', coalesce((select jsonb_agg(jsonb_build_object('porte', a.plano_porte, 'nivel', a.plano_nivel, 'escritorios', a.n, 'mrr', a.mrr))
                  from (select plano_porte, plano_nivel, count(*) n, sum(valor_mensal) mrr from public.assinaturas where status = 'active' group by 1, 2) a), '[]'::jsonb),
    'escritorios', coalesce((select jsonb_agg(x) from (
        select jsonb_build_object('id', e.id, 'nome', e.nome, 'status', e.status, 'porte', e.plano_porte, 'nivel', e.plano_nivel,
               'trial_ends_at', e.trial_ends_at, 'usuarios', (select count(*) from public.usuarios u where u.escritorio_id = e.id and u.ativo),
               'processos', (select count(*) from public.processos p where p.escritorio_id = e.id),
               'ultimo_acesso', (select max(u.ultimo_acesso_em) from public.usuarios u where u.escritorio_id = e.id),
               'mrr', (select a.valor_mensal from public.assinaturas a where a.escritorio_id = e.id and a.status = 'active')) x
        from public.escritorios e where e.deleted_at is null order by e.created_at desc limit 500) s), '[]'::jsonb)
  );
end;
$$;

-- =====================================================================
-- Rotinas agendadas

create extension if not exists pg_cron;

create or replace function interno.rotina_alertas_prazo()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hoje date := (now() at time zone 'America/Sao_Paulo')::date;
  r record;
  v_chave text;
begin
  for r in
    select p.*, (p.data_fim - v_hoje) as faltam
    from public.prazos p
    where p.status = 'aberto' and p.data_fim is not null and p.data_fim between v_hoje - 1 and v_hoje + 3
  loop
    v_chave := 'd' || r.faltam;
    continue when r.alertas_enviados ? v_chave;
    -- Responsável
    insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
    values (r.escritorio_id, r.responsavel_id, 'prazo',
            case when r.faltam < 0 then 'Prazo vencido: ' when r.faltam = 0 then 'Prazo vence hoje: ' else 'Prazo em ' || r.faltam || ' dia(s): ' end || r.titulo,
            'Vencimento ' || to_char(r.data_fim, 'DD/MM/YYYY'), jsonb_build_object('prazo_id', r.id, 'processo_id', r.processo_id));
    -- Escalonamento para os sócios
    if r.faltam <= r.escalonar_dias_antes then
      insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, metadados)
      select r.escritorio_id, u.id, 'prazo_escalonado', 'Prazo sem baixa: ' || r.titulo,
             'Vence ' || to_char(r.data_fim, 'DD/MM/YYYY') || ' e ainda está aberto.', jsonb_build_object('prazo_id', r.id, 'processo_id', r.processo_id)
      from public.usuarios u
      where u.escritorio_id = r.escritorio_id and u.perfil = 'socio' and u.ativo and u.id is distinct from r.responsavel_id;
    end if;
    update public.prazos set alertas_enviados = alertas_enviados || jsonb_build_object(v_chave, now()) where id = r.id;
  end loop;
end;
$$;

create or replace function interno.rotina_diaria()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.lancamentos set status = 'atrasado'
   where status = 'pendente' and pago_em is null and vencimento < (now() at time zone 'America/Sao_Paulo')::date;
  update public.convites set status = 'expirado' where status = 'pendente' and expira_em < now();
  -- Mantém o calendário forense gerado para os próximos anos.
  perform interno.gerar_calendario(extract(year from now())::int + 2);
end;
$$;

create or replace function interno.rotina_testes()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.escritorios e set status = 'inactive'
   where e.status = 'trialing' and e.trial_ends_at < now()
     and not exists (select 1 from public.assinaturas a where a.escritorio_id = e.id and a.status = 'active');
  update public.assinaturas a set status = 'incomplete'
   where a.status = 'trialing' and exists (select 1 from public.escritorios e where e.id = a.escritorio_id and e.status = 'inactive');
end;
$$;

select cron.schedule('voratissa-alertas-prazo', '0 10 * * *', 'select interno.rotina_alertas_prazo()');
select cron.schedule('voratissa-rotina-diaria', '15 9 * * *', 'select interno.rotina_diaria()');
select cron.schedule('voratissa-expirar-testes', '20 * * * *', 'select interno.rotina_testes()');
