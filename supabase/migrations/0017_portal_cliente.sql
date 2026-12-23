-- Portal do cliente por link: o escritório gera um link secreto por cliente; o cliente abre no celular,
-- sem criar conta, e vê seus processos, andamentos, audiências, documentos liberados e pagamentos em aberto.

alter table public.clientes
  add column portal_token text unique,
  add column portal_link_em timestamptz,
  add column portal_ultimo_acesso timestamptz;

-- Gera (ou troca) o link do portal. Trocar o link invalida o anterior.
create or replace function public.gerar_link_portal(p_cliente_id uuid)
returns text language plpgsql security definer set search_path = ''
as $$
declare
  v_esc uuid := public.current_escritorio_id();
  v_token text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if v_esc is null or not public.tem_perfil(array['socio', 'advogado', 'estagiario']) then
    raise exception 'sem permissão';
  end if;
  if not public.tem_recurso('portal', v_esc) then
    raise exception 'limite_plano:portal';
  end if;
  update public.clientes set portal_token = v_token, portal_ativo = true, portal_link_em = now()
  where id = p_cliente_id and escritorio_id = v_esc;
  if not found then raise exception 'cliente não encontrado'; end if;
  return v_token;
end;
$$;

create or replace function public.revogar_link_portal(p_cliente_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_esc uuid := public.current_escritorio_id();
begin
  if v_esc is null or not public.tem_perfil(array['socio', 'advogado', 'estagiario']) then
    raise exception 'sem permissão';
  end if;
  update public.clientes set portal_token = null, portal_ativo = false where id = p_cliente_id and escritorio_id = v_esc;
end;
$$;

-- Dados que o cliente vê. Processos sigilosos não aparecem.
create or replace function public.portal_por_token(p_token text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_ip text := coalesce(split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1), 'desconhecido');
  c record;
begin
  if not public.consumir_rate_limit('portal:' || v_ip, 120, 3600) then
    raise exception 'Muitos acessos seguidos. Aguarde alguns minutos.';
  end if;
  select cl.id, cl.nome, cl.escritorio_id, e.nome as escritorio, e.telefone, e.email, e.cidade, e.uf
    into c
  from public.clientes cl join public.escritorios e on e.id = cl.escritorio_id
  where cl.portal_token = p_token and length(p_token) >= 32 and cl.portal_ativo
    and e.status in ('trialing', 'active', 'past_due') and public.tem_recurso('portal', e.id);
  if not found then return null; end if;

  update public.clientes set portal_ultimo_acesso = now() where id = c.id;

  return jsonb_build_object(
    'cliente', c.nome,
    'escritorio', jsonb_build_object('nome', c.escritorio, 'telefone', c.telefone, 'email', c.email, 'cidade', c.cidade, 'uf', c.uf),
    'processos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'numero', p.numero_cnj, 'titulo', p.titulo, 'area', p.area, 'fase', p.fase, 'status', p.status,
        'vara', p.vara, 'comarca', p.comarca, 'uf', p.uf, 'parte_contraria', p.parte_contraria,
        'andamentos', coalesce((
          select jsonb_agg(jsonb_build_object('data', a.data, 'texto', coalesce(nullif(a.texto_simples, ''), a.descricao)) order by a.data desc)
          from (select * from public.andamentos a2 where a2.processo_id = p.id order by a2.data desc limit 8) a), '[]'::jsonb),
        'audiencias', coalesce((
          select jsonb_agg(jsonb_build_object('data_hora', au.data_hora, 'tipo', au.tipo, 'modalidade', au.modalidade, 'local', au.local, 'link', au.link) order by au.data_hora)
          from public.audiencias au where au.processo_id = p.id and au.data_hora >= now() - interval '1 day' and coalesce(au.status, '') not in ('cancelada', 'realizada')), '[]'::jsonb)
      ) order by p.updated_at desc)
      from public.processos p where p.cliente_id = c.id and not coalesce(p.sigiloso, false)), '[]'::jsonb),
    'documentos', coalesce((
      select jsonb_agg(jsonb_build_object('id', d.id, 'nome', d.nome, 'tipo', d.tipo, 'data', d.created_at, 'arquivo', d.storage_path is not null) order by d.created_at desc)
      from public.documentos d
      left join public.processos p on p.id = d.processo_id
      where d.escritorio_id = c.escritorio_id and d.visivel_cliente
        and (d.cliente_id = c.id or p.cliente_id = c.id) and not coalesce(p.sigiloso, false)), '[]'::jsonb),
    'pagamentos', coalesce((
      select jsonb_agg(jsonb_build_object('descricao', l.descricao, 'valor', l.valor, 'vencimento', l.vencimento, 'atrasado', l.vencimento < current_date) order by l.vencimento)
      from public.lancamentos l
      where l.cliente_id = c.id and l.tipo = 'receita' and l.pago_em is null and coalesce(l.status, '') not in ('pago', 'cancelado')), '[]'::jsonb)
  );
end;
$$;

-- Documento liberado: devolve o caminho no armazenamento (a função de borda gera o link de download)
-- ou o texto, para documentos gerados no sistema.
create or replace function public.portal_documento(p_token text, p_documento_id uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('nome', d.nome, 'storage_path', d.storage_path, 'conteudo_html', d.conteudo_html)
  from public.clientes cl
  join public.documentos d on d.escritorio_id = cl.escritorio_id and d.id = p_documento_id and d.visivel_cliente
  left join public.processos p on p.id = d.processo_id
  where cl.portal_token = p_token and length(p_token) >= 32 and cl.portal_ativo
    and (d.cliente_id = cl.id or p.cliente_id = cl.id) and not coalesce(p.sigiloso, false)
    and public.tem_recurso('portal', cl.escritorio_id);
$$;

revoke execute on function public.gerar_link_portal(uuid) from public, anon;
revoke execute on function public.revogar_link_portal(uuid) from public, anon;
revoke execute on function public.portal_por_token(text) from public;
revoke execute on function public.portal_documento(text, uuid) from public, anon, authenticated;
grant execute on function public.gerar_link_portal(uuid) to authenticated;
grant execute on function public.revogar_link_portal(uuid) to authenticated;
grant execute on function public.portal_por_token(text) to anon, authenticated;
grant execute on function public.portal_documento(text, uuid) to service_role;
