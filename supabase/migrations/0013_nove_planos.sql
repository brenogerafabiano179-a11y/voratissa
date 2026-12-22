-- Grade de 9 planos: 3 níveis de recursos (Start, Escritório, Elite) × 3 faixas de usuários (até 3, 10 e 30).
-- Todos os planos têm o básico e as IAs; o Escritório soma controle e atendimento; o Elite tem tudo.

alter table public.planos
  add column nivel text,
  add column faixa_usuarios int,
  add column max_acoes_ia int;  -- null = ilimitado

insert into public.planos (id, nome, nivel, faixa_usuarios, preco_mensal, preco_usuario_extra, max_usuarios, max_processos_ativos, max_oabs, armazenamento_gb, max_acoes_ia, recursos, ordem) values
  ('start_3',       'Start · até 3 usuários',       'start',       3,   97, 29,  3,   500,  3,   20,  300, '{ia,publicacoes}', 11),
  ('start_10',      'Start · até 10 usuários',      'start',      10,  197, 29, 10,  2000, 10,  100, 1000, '{ia,publicacoes}', 12),
  ('start_30',      'Start · até 30 usuários',      'start',      30,  397, 20, 30, 10000, 30,  500, 3000, '{ia,publicacoes}', 13),
  ('escritorio_3',  'Escritório · até 3 usuários',  'escritorio',  3,  297, 29,  3,   500,  3,   20,  300, '{ia,publicacoes,bi,sigilo,metas,campos_personalizados,portal,whatsapp,assinatura_eletronica}', 21),
  ('escritorio_10', 'Escritório · até 10 usuários', 'escritorio', 10,  497, 29, 10,  2000, 10,  100, 1000, '{ia,publicacoes,bi,sigilo,metas,campos_personalizados,portal,whatsapp,assinatura_eletronica}', 22),
  ('escritorio_30', 'Escritório · até 30 usuários', 'escritorio', 30,  897, 20, 30, 10000, 30,  500, 3000, '{ia,publicacoes,bi,sigilo,metas,campos_personalizados,portal,whatsapp,assinatura_eletronica}', 23),
  ('elite_3',       'Elite · até 3 usuários',       'elite',       3,  597, 29,  3,  null,  3,   50,  600, '{ia,publicacoes,bi,sigilo,metas,campos_personalizados,portal,whatsapp,assinatura_eletronica,fluxos,jurimetria,api,white_label,controladoria}', 31),
  ('elite_10',      'Elite · até 10 usuários',      'elite',      10,  997, 29, 10,  null, 10,  250, 2000, '{ia,publicacoes,bi,sigilo,metas,campos_personalizados,portal,whatsapp,assinatura_eletronica,fluxos,jurimetria,api,white_label,controladoria}', 32),
  ('elite_30',      'Elite · até 30 usuários',      'elite',      30, 1697, 20, 30,  null, 30, 1024, 6000, '{ia,publicacoes,bi,sigilo,metas,campos_personalizados,portal,whatsapp,assinatura_eletronica,fluxos,jurimetria,api,white_label,controladoria}', 33);

-- Escritórios e assinaturas existentes vão para o plano equivalente.
alter table public.escritorios disable trigger proteger_campos_escritorio;
update public.escritorios set plano = case plano when 'start' then 'start_3' when 'escritorio' then 'escritorio_10' when 'elite' then 'elite_30' else plano end
  where plano in ('start', 'escritorio', 'elite');
alter table public.escritorios enable trigger proteger_campos_escritorio;
update public.assinaturas set plano = case plano when 'start' then 'start_3' when 'escritorio' then 'escritorio_10' when 'elite' then 'elite_30' else plano end
  where plano in ('start', 'escritorio', 'elite');
alter table public.escritorios alter column plano set default 'start_3';
delete from public.planos where id in ('start', 'escritorio', 'elite');

alter table public.planos
  alter column nivel set not null,
  alter column faixa_usuarios set not null,
  add constraint planos_nivel_check check (nivel in ('start', 'escritorio', 'elite')),
  add constraint planos_faixa_check check (faixa_usuarios in (3, 10, 30));

-- No teste grátis vale o Elite da mesma faixa de usuários: todos os recursos, mesmo limite de pessoas.
create or replace function public.plano_efetivo(p_escritorio_id uuid default null)
returns public.planos
language sql stable security definer set search_path = ''
as $$
  select p.* from public.escritorios e
  join public.planos c on c.id = e.plano
  join public.planos p on p.id = case when e.status = 'trialing' then 'elite_' || c.faixa_usuarios else c.id end
  where e.id = coalesce(p_escritorio_id, public.current_escritorio_id());
$$;

-- Cadastro: o tamanho escolhido vira a faixa de usuários e o nível vem do plano escolhido na landing.
drop function public.criar_escritorio_teste(uuid, text, text, text, text, text, text, text, text);
create or replace function public.criar_escritorio_teste(p_user_id uuid, p_nome_escritorio text, p_nome text, p_email text, p_telefone text DEFAULT NULL::text, p_oab_numero text DEFAULT NULL::text, p_oab_uf text DEFAULT NULL::text, p_porte text DEFAULT 'pequeno'::text, p_politica_versao text DEFAULT NULL::text, p_nivel text DEFAULT 'escritorio'::text)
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
  if p_nivel not in ('start', 'escritorio', 'elite') then
    raise exception 'nível inválido';
  end if;
  if exists (select 1 from public.usuarios where id = p_user_id) then
    raise exception 'usuário já pertence a um escritório';
  end if;
  v_plano := p_nivel || '_' || case p_porte when 'grande' then '30' when 'medio' then '10' else '3' end;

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
revoke execute on function public.criar_escritorio_teste(uuid, text, text, text, text, text, text, text, text, text) from anon, authenticated, public;
grant execute on function public.criar_escritorio_teste(uuid, text, text, text, text, text, text, text, text, text) to service_role;
