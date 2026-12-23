-- Assinatura eletrônica simples (Lei 14.063/2020) de documentos gerados no sistema.
-- O texto é congelado no envio; quem assina informa nome e CPF; ficam registrados data, IP,
-- navegador e o hash SHA-256 do texto assinado.

alter table public.assinaturas_documento
  add column criado_por uuid references public.usuarios(id) on delete set null,
  add column conteudo_assinado text,
  add column hash_enviado text,
  add column visualizado_em timestamptz,
  add column nome_assinado text,
  add column cpf_assinado text,
  add column recusado_em timestamptz,
  add column motivo_recusa text;

-- Antes de criar: confere o plano, congela o texto e calcula o hash.
create or replace function interno.preparar_assinatura()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_html text;
begin
  if not public.tem_recurso('assinatura_eletronica', new.escritorio_id) then
    raise exception 'limite_plano:assinatura_eletronica';
  end if;
  select d.conteudo_html, coalesce(new.processo_id, d.processo_id) into v_html, new.processo_id
  from public.documentos d where d.id = new.documento_id and d.escritorio_id = new.escritorio_id;
  if v_html is null or length(trim(v_html)) = 0 then
    raise exception 'Só documentos gerados pelo sistema (com texto) podem ser enviados para assinatura';
  end if;
  if length(trim(coalesce(new.signatario_nome, ''))) < 3 then
    raise exception 'Informe o nome de quem vai assinar';
  end if;
  new.signatario_documento := nullif(public.so_digitos(coalesce(new.signatario_documento, '')), '');
  new.conteudo_assinado := v_html;
  new.hash_enviado := encode(extensions.digest(v_html, 'sha256'), 'hex');
  new.criado_por := coalesce(new.criado_por, (select auth.uid()));
  new.status := 'pendente';
  return new;
end;
$$;
create trigger assinaturas_documento_preparar before insert on public.assinaturas_documento
  for each row execute function interno.preparar_assinatura();

-- Página pública: dados para quem vai assinar.
create or replace function public.assinatura_por_token(p_token text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  r record;
begin
  select a.id, a.signatario_nome, a.status, a.expira_em, a.assinado_em, a.nome_assinado, a.hash_documento, a.hash_enviado,
         a.conteudo_assinado, d.nome as documento, e.nome as escritorio
    into r
  from public.assinaturas_documento a
  join public.documentos d on d.id = a.documento_id
  join public.escritorios e on e.id = a.escritorio_id
  where a.token = p_token and length(p_token) >= 32;
  if not found then
    return null;
  end if;
  if r.status in ('pendente', 'visualizado') and r.expira_em <= now() then
    update public.assinaturas_documento set status = 'expirado' where id = r.id;
    r.status := 'expirado';
  elsif r.status = 'pendente' then
    update public.assinaturas_documento set status = 'visualizado', visualizado_em = now() where id = r.id;
    r.status := 'visualizado';
  end if;
  return jsonb_build_object(
    'signatario', r.signatario_nome, 'status', r.status, 'expira_em', r.expira_em, 'assinado_em', r.assinado_em,
    'nome_assinado', r.nome_assinado, 'hash', coalesce(r.hash_documento, r.hash_enviado),
    'conteudo', r.conteudo_assinado, 'documento', r.documento, 'escritorio', r.escritorio);
end;
$$;

-- A função antiga (assinar_por_token) não confere CPF nem pega o IP no servidor: fica bloqueada para uso público.
revoke execute on function public.assinar_por_token(text, text, text) from public, anon, authenticated;

create or replace function public.assinar_documento(p_token text, p_nome text, p_cpf text, p_user_agent text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_ip text := coalesce(split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1), 'desconhecido');
  v_cpf text := public.so_digitos(coalesce(p_cpf, ''));
  a record;
begin
  if not public.consumir_rate_limit('assinar:' || v_ip, 20, 3600) then
    raise exception 'Muitas tentativas. Aguarde alguns minutos.';
  end if;
  select * into a from public.assinaturas_documento where token = p_token and length(p_token) >= 32 for update;
  if not found then raise exception 'Link de assinatura inválido'; end if;
  if a.status not in ('pendente', 'visualizado') then raise exception 'Este documento não está mais disponível para assinatura'; end if;
  if a.expira_em <= now() then raise exception 'O prazo para assinar este documento terminou'; end if;
  if length(trim(coalesce(p_nome, ''))) < 5 then raise exception 'Digite seu nome completo'; end if;
  if length(v_cpf) not in (11, 14) then raise exception 'Informe um CPF ou CNPJ válido'; end if;
  if a.signatario_documento is not null and a.signatario_documento <> v_cpf then
    raise exception 'O CPF ou CNPJ não confere com o informado pelo escritório';
  end if;

  update public.assinaturas_documento set
    status = 'assinado', assinado_em = now(), ip = v_ip, user_agent = left(p_user_agent, 300),
    nome_assinado = left(trim(p_nome), 160), cpf_assinado = v_cpf,
    hash_documento = encode(extensions.digest(a.conteudo_assinado, 'sha256'), 'hex')
  where id = a.id;

  insert into public.audit_logs (escritorio_id, usuario_id, acao, entidade, entidade_id, metadados, ip)
  values (a.escritorio_id, null, 'assinaturas_documento.assinada', 'assinaturas_documento', a.id,
          jsonb_build_object('nome', trim(p_nome), 'documento_id', a.documento_id), v_ip);
  insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, link, metadados)
  select a.escritorio_id, a.criado_por, 'assinatura', 'Documento assinado',
         trim(p_nome) || ' assinou ' || d.nome, '/documentos', jsonb_build_object('assinatura_id', a.id)
  from public.documentos d where d.id = a.documento_id;

  return public.assinatura_por_token(p_token);
end;
$$;

create or replace function public.recusar_documento(p_token text, p_motivo text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  a record;
begin
  select * into a from public.assinaturas_documento where token = p_token and length(p_token) >= 32 for update;
  if not found then raise exception 'Link de assinatura inválido'; end if;
  if a.status not in ('pendente', 'visualizado') then raise exception 'Este documento não está mais disponível para assinatura'; end if;
  update public.assinaturas_documento set status = 'recusado', recusado_em = now(), motivo_recusa = left(nullif(trim(p_motivo), ''), 500) where id = a.id;
  insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, link, metadados)
  select a.escritorio_id, a.criado_por, 'assinatura', 'Assinatura recusada',
         a.signatario_nome || ' recusou ' || d.nome || coalesce(': ' || left(nullif(trim(p_motivo), ''), 120), ''), '/documentos', jsonb_build_object('assinatura_id', a.id)
  from public.documentos d where d.id = a.documento_id;
  return public.assinatura_por_token(p_token);
end;
$$;

revoke execute on function public.assinatura_por_token(text) from public;
revoke execute on function public.assinar_documento(text, text, text, text) from public;
revoke execute on function public.recusar_documento(text, text) from public;
grant execute on function public.assinatura_por_token(text) to anon, authenticated;
grant execute on function public.assinar_documento(text, text, text, text) to anon, authenticated;
grant execute on function public.recusar_documento(text, text) to anon, authenticated;
