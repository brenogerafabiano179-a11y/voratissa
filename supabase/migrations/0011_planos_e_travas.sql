-- Planos do DireitoGest (Start, Escritório, Elite) e as travas de cada um.
-- Os valores e limites ficam só na tabela public.planos: mudou o preço ou o limite, muda aqui.

create table public.planos (
  id text primary key,
  nome text not null,
  preco_mensal numeric(10,2) not null,
  preco_usuario_extra numeric(10,2) not null default 29,
  max_usuarios int,              -- null = ilimitado
  max_processos_ativos int,      -- null = ilimitado
  max_oabs int,                  -- null = ilimitado
  armazenamento_gb int not null,
  recursos text[] not null default '{}',
  ordem int not null
);
alter table public.planos enable row level security;
create policy planos_select on public.planos for select to anon, authenticated using (true);

insert into public.planos (id, nome, preco_mensal, max_usuarios, max_processos_ativos, max_oabs, armazenamento_gb, recursos, ordem) values
  ('start', 'Start', 97, 2, 300, 1, 10, '{}', 1),
  ('escritorio', 'Escritório', 297, 10, 2000, 5, 100,
     '{ia,whatsapp,portal,assinatura_eletronica,bi,sigilo,metas}', 2),
  ('elite', 'Elite', 697, null, null, null, 500,
     '{ia,whatsapp,portal,assinatura_eletronica,bi,sigilo,metas,jurimetria,api,white_label,controladoria,campos_personalizados,fluxos}', 3);

alter table public.escritorios
  add column plano text not null default 'start' references public.planos(id),
  add column usuarios_extras int not null default 0 check (usuarios_extras >= 0);
create index on public.escritorios (plano);

update public.escritorios set plano = case plano_porte when 'grande' then 'elite' when 'medio' then 'escritorio' else 'start' end;

alter table public.assinaturas add column plano text references public.planos(id);
create index on public.assinaturas (plano);
update public.assinaturas a set plano = e.plano from public.escritorios e where e.id = a.escritorio_id;

-- Plano que vale agora para o escritório: durante o teste grátis tudo fica liberado (Elite).
create or replace function public.plano_efetivo(p_escritorio_id uuid default null)
returns public.planos
language sql stable security definer set search_path = ''
as $$
  select p.* from public.escritorios e
  join public.planos p on p.id = case when e.status = 'trialing' then 'elite' else e.plano end
  where e.id = coalesce(p_escritorio_id, public.current_escritorio_id());
$$;

create or replace function public.tem_recurso(p_recurso text, p_escritorio_id uuid default null)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(p_recurso = any((public.plano_efetivo(p_escritorio_id)).recursos), false);
$$;

-- Uso atual de cada limite, para a tela Plano.
create or replace function public.uso_plano()
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'usuarios', (select count(*) from public.usuarios u where u.escritorio_id = e.id and u.ativo and u.perfil <> 'correspondente'),
    'convites', (select count(*) from public.convites c where c.escritorio_id = e.id and c.status = 'pendente'),
    'processos_ativos', (select count(*) from public.processos p where p.escritorio_id = e.id and p.status = 'ativo'),
    'oabs', (select count(*) from public.monitoramentos m where m.escritorio_id = e.id and m.tipo = 'oab' and m.ativo),
    'armazenamento_bytes', (select coalesce(sum(d.tamanho_bytes), 0) from public.documentos d where d.escritorio_id = e.id),
    'plano_efetivo', (public.plano_efetivo(e.id)).id
  )
  from public.escritorios e where e.id = public.current_escritorio_id();
$$;

-- Travas no banco ----------------------------------------------------------

create or replace function interno.trava_processos()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_plano public.planos; v_ativos int;
begin
  v_plano := public.plano_efetivo(new.escritorio_id);
  if new.sigiloso and not ('sigilo' = any(v_plano.recursos)) and (tg_op = 'INSERT' or not old.sigiloso) then
    raise exception 'limite_plano:sigilo' using hint = 'Processos sigilosos fazem parte do plano Escritório.';
  end if;
  if v_plano.max_processos_ativos is not null and new.status = 'ativo' and (tg_op = 'INSERT' or old.status <> 'ativo') then
    select count(*) into v_ativos from public.processos where escritorio_id = new.escritorio_id and status = 'ativo';
    if v_ativos >= v_plano.max_processos_ativos then
      raise exception 'limite_plano:processos' using hint = format('Seu plano permite %s processos ativos.', v_plano.max_processos_ativos);
    end if;
  end if;
  return new;
end $$;
create trigger trava_processos before insert or update of status, sigiloso on public.processos
  for each row execute function interno.trava_processos();

create or replace function interno.trava_monitoramentos()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_plano public.planos; v_n int;
begin
  if new.tipo <> 'oab' or not new.ativo then return new; end if;
  v_plano := public.plano_efetivo(new.escritorio_id);
  if v_plano.max_oabs is not null and (tg_op = 'INSERT' or not old.ativo) then
    select count(*) into v_n from public.monitoramentos where escritorio_id = new.escritorio_id and tipo = 'oab' and ativo;
    if v_n >= v_plano.max_oabs then raise exception 'limite_plano:oabs'; end if;
  end if;
  return new;
end $$;
create trigger trava_monitoramentos before insert or update of ativo on public.monitoramentos
  for each row execute function interno.trava_monitoramentos();

create or replace function interno.trava_armazenamento()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_plano public.planos; v_usado bigint;
begin
  if coalesce(new.tamanho_bytes, 0) = 0 then return new; end if;
  v_plano := public.plano_efetivo(new.escritorio_id);
  select coalesce(sum(tamanho_bytes), 0) into v_usado from public.documentos where escritorio_id = new.escritorio_id;
  if v_usado + new.tamanho_bytes > v_plano.armazenamento_gb::bigint * 1024 * 1024 * 1024 then
    raise exception 'limite_plano:armazenamento';
  end if;
  return new;
end $$;
create trigger trava_armazenamento before insert on public.documentos
  for each row execute function interno.trava_armazenamento();

create or replace function interno.trava_recursos()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_table_name = 'clientes' then
    if new.portal_ativo and (tg_op = 'INSERT' or not coalesce(old.portal_ativo, false)) and not public.tem_recurso('portal', new.escritorio_id) then
      raise exception 'limite_plano:portal';
    end if;
  elsif tg_table_name = 'metas' and not public.tem_recurso('metas', new.escritorio_id) then
    raise exception 'limite_plano:metas';
  elsif tg_table_name = 'campos_personalizados' and not public.tem_recurso('campos_personalizados', new.escritorio_id) then
    raise exception 'limite_plano:campos_personalizados';
  elsif tg_table_name = 'fluxos_automaticos' and not public.tem_recurso('fluxos', new.escritorio_id) then
    raise exception 'limite_plano:fluxos';
  end if;
  return new;
end $$;
create trigger trava_recursos before insert or update of portal_ativo on public.clientes for each row execute function interno.trava_recursos();
create trigger trava_recursos before insert on public.metas for each row execute function interno.trava_recursos();
create trigger trava_recursos before insert on public.campos_personalizados for each row execute function interno.trava_recursos();
create trigger trava_recursos before insert on public.fluxos_automaticos for each row execute function interno.trava_recursos();

-- O sócio edita os dados do escritório, mas plano, situação e teste só mudam pela cobrança ou pela Growthfy.
create or replace function interno.proteger_campos_escritorio()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.role()) = 'service_role' or public.is_platform_admin() or (select auth.uid()) is null then
    return new;
  end if;
  if new.plano is distinct from old.plano or new.status is distinct from old.status
     or new.trial_ends_at is distinct from old.trial_ends_at or new.usuarios_extras is distinct from old.usuarios_extras
     or new.plano_porte is distinct from old.plano_porte or new.plano_nivel is distinct from old.plano_nivel
     or new.slug is distinct from old.slug or new.deleted_at is distinct from old.deleted_at then
    raise exception 'campo protegido';
  end if;
  return new;
end $$;
create trigger proteger_campos_escritorio before update on public.escritorios
  for each row execute function interno.proteger_campos_escritorio();

-- Cadastro: o tamanho escolhido vira o plano.
create or replace function public.criar_escritorio_teste(p_user_id uuid, p_nome_escritorio text, p_nome text, p_email text, p_telefone text DEFAULT NULL::text, p_oab_numero text DEFAULT NULL::text, p_oab_uf text DEFAULT NULL::text, p_porte text DEFAULT 'pequeno'::text, p_politica_versao text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_escritorio uuid;
  v_funil uuid;
  v_slug text;
  v_plano text;
begin
  if p_porte not in ('pequeno', 'medio', 'grande') then
    raise exception 'porte inválido';
  end if;
  if exists (select 1 from public.usuarios where id = p_user_id) then
    raise exception 'usuário já pertence a um escritório';
  end if;
  v_plano := case p_porte when 'grande' then 'elite' when 'medio' then 'escritorio' else 'start' end;

  v_slug := trim(both '-' from lower(regexp_replace(public.normalizar(p_nome_escritorio), '[^a-z0-9]+', '-', 'g'))) || '-' || substr(gen_random_uuid()::text, 1, 6);

  insert into public.escritorios (nome, slug, email, telefone, uf, plano_porte, plano_nivel, plano, status, trial_ends_at)
  values (p_nome_escritorio, v_slug, p_email, nullif(p_telefone, ''), upper(nullif(p_oab_uf, '')), p_porte, 'profissional', v_plano, 'trialing', now() + interval '7 days')
  returning id into v_escritorio;

  insert into public.usuarios (id, escritorio_id, nome, email, perfil, oab_numero, oab_uf, telefone, privacidade_aceita_em, privacidade_versao)
  values (p_user_id, v_escritorio, p_nome, p_email, 'socio', nullif(p_oab_numero, ''), upper(nullif(p_oab_uf, '')), nullif(p_telefone, ''),
          case when p_politica_versao is null then null else now() end, p_politica_versao);

  insert into public.assinaturas (escritorio_id, plano_porte, plano_nivel, plano, status)
  values (v_escritorio, p_porte, 'profissional', v_plano, 'trialing');

  insert into public.funis (escritorio_id, nome, padrao) values (v_escritorio, 'Captação de clientes', true) returning id into v_funil;
  insert into public.funil_etapas (escritorio_id, funil_id, nome, posicao, cor, ganho, perdido) values
    (v_escritorio, v_funil, 'Novo contato', 0, '#345F98', false, false),
    (v_escritorio, v_funil, 'Atendimento', 1, '#C9A14A', false, false),
    (v_escritorio, v_funil, 'Proposta', 2, '#B87924', false, false),
    (v_escritorio, v_funil, 'Contrato assinado', 3, '#2E8B67', true, false),
    (v_escritorio, v_funil, 'Perdido', 4, '#C34B4B', false, true);

  insert into public.regua_cobranca (escritorio_id, dias_relativos, canal, mensagem) values
    (v_escritorio, -3, 'whatsapp', 'Olá, {{cliente.nome}}! Seus honorários de {{valor}} vencem em {{vencimento}}. Segue o link para pagamento: {{link}}'),
    (v_escritorio, 0, 'whatsapp', 'Olá, {{cliente.nome}}! Hoje é o vencimento dos honorários de {{valor}}. Link: {{link}}'),
    (v_escritorio, 3, 'whatsapp', 'Olá, {{cliente.nome}}. Não identificamos o pagamento de {{valor}}, vencido em {{vencimento}}. Link atualizado: {{link}}');

  if nullif(p_oab_numero, '') is not null and nullif(p_oab_uf, '') is not null then
    insert into public.monitoramentos (escritorio_id, tipo, valor, uf, descricao, usuario_id)
    values (v_escritorio, 'oab', public.so_digitos(p_oab_numero), upper(p_oab_uf), 'OAB de ' || p_nome, p_user_id);
  end if;

  update public.escritorios set onboarding = jsonb_build_object('importar_oab', p_oab_numero is not null, 'equipe', false, 'whatsapp', false, 'regua', false, 'portal', false, 'fluxo', false)
  where id = v_escritorio;

  return v_escritorio;
end;
$function$;

-- Painel Growthfy com o plano de cada escritório.
create or replace function public.painel_growthfy()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not public.is_platform_admin() then raise exception 'acesso restrito'; end if;
  return jsonb_build_object(
    'mrr', (select coalesce(sum(a.valor_mensal), 0) from public.assinaturas a where a.status = 'active'),
    'pagantes', (select count(*) from public.assinaturas a where a.status = 'active'),
    'em_teste', (select count(*) from public.escritorios e where e.status = 'trialing'),
    'inadimplentes', (select count(*) from public.assinaturas a where a.status = 'past_due'),
    'cancelados_30d', (select count(*) from public.assinaturas a where a.cancelada_em > now() - interval '30 days'),
    'por_plano', coalesce((select jsonb_agg(jsonb_build_object('plano', a.plano, 'escritorios', a.n, 'mrr', a.mrr))
                  from (select plano, count(*) n, sum(valor_mensal) mrr from public.assinaturas where status = 'active' group by 1) a), '[]'::jsonb),
    'escritorios', coalesce((select jsonb_agg(x) from (
        select jsonb_build_object('id', e.id, 'nome', e.nome, 'status', e.status, 'plano', e.plano,
               'trial_ends_at', e.trial_ends_at, 'usuarios', (select count(*) from public.usuarios u where u.escritorio_id = e.id and u.ativo),
               'processos', (select count(*) from public.processos p where p.escritorio_id = e.id),
               'ultimo_acesso', (select max(u.ultimo_acesso_em) from public.usuarios u where u.escritorio_id = e.id),
               'mrr', (select a.valor_mensal from public.assinaturas a where a.escritorio_id = e.id and a.status = 'active')) x
        from public.escritorios e where e.deleted_at is null order by e.created_at desc limit 500) s), '[]'::jsonb)
  );
end;
$function$;

revoke execute on function public.plano_efetivo(uuid), public.tem_recurso(text, uuid), public.uso_plano() from anon, public;
grant execute on function public.plano_efetivo(uuid), public.tem_recurso(text, uuid), public.uso_plano() to authenticated;
