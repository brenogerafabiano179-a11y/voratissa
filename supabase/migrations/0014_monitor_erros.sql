-- Monitor de erros próprio: o navegador registra erros não tratados; a equipe Growthfy vê tudo no Painel
-- e recebe uma notificação no sino quando aparece um erro novo (ou que voltou depois de resolvido).

create table public.erros_sistema (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  assinatura text not null,                -- agrupa ocorrências do mesmo erro
  mensagem text not null,
  pilha text,
  url text,
  navegador text,
  versao text,
  escritorio_id uuid references public.escritorios(id) on delete set null,
  usuario_id uuid references public.usuarios(id) on delete set null,
  resolvido_em timestamptz
);
create index erros_sistema_assinatura_idx on public.erros_sistema (assinatura, created_at desc);
create index erros_sistema_created_idx on public.erros_sistema (created_at desc);

alter table public.erros_sistema enable row level security;
create policy erros_select on public.erros_sistema for select to authenticated using ((select public.is_platform_admin()));
create policy erros_update on public.erros_sistema for update to authenticated using ((select public.is_platform_admin()));
create policy erros_delete on public.erros_sistema for delete to authenticated using ((select public.is_platform_admin()));
-- Inserção só pela função abaixo.

create or replace function public.registrar_erro(p_mensagem text, p_pilha text default null, p_url text default null, p_navegador text default null, p_versao text default null)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_ip text := coalesce(split_part(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ',', 1), 'desconhecido');
  v_msg text := left(coalesce(nullif(trim(p_mensagem), ''), 'Erro sem mensagem'), 500);
  v_pilha text := left(p_pilha, 4000);
  v_assinatura text;
  v_novo boolean;
  v_esc uuid;
begin
  -- No máximo 30 registros por hora por usuário (ou por IP, para quem não está logado).
  if not public.consumir_rate_limit('erro:' || coalesce(v_uid::text, v_ip), 30, 3600) then
    return;
  end if;

  -- Mesmo erro = mesma mensagem (sem números) + primeira linha da pilha.
  v_assinatura := md5(regexp_replace(v_msg, '[0-9]+', '#', 'g') || '|' || coalesce(split_part(v_pilha, E'\n', 2), ''));
  select u.escritorio_id into v_esc from public.usuarios u where u.id = v_uid;

  -- Avisa se é a primeira vez nas últimas 24 h (ou se tinha sido resolvido).
  v_novo := not exists (
    select 1 from public.erros_sistema e
    where e.assinatura = v_assinatura and e.resolvido_em is null and e.created_at > now() - interval '24 hours'
  );

  insert into public.erros_sistema (assinatura, mensagem, pilha, url, navegador, versao, escritorio_id, usuario_id)
  values (v_assinatura, v_msg, v_pilha, left(p_url, 500), left(p_navegador, 300), left(p_versao, 40), v_esc, v_uid);

  if v_novo then
    insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, link, metadados)
    select u.escritorio_id, u.id, 'erro_sistema', 'Erro no sistema', left(v_msg, 140), '/growthfy', jsonb_build_object('assinatura', v_assinatura)
    from public.usuarios u
    where u.is_platform_staff and u.ativo and u.escritorio_id is not null;
  end if;
end;
$$;
revoke execute on function public.registrar_erro(text, text, text, text, text) from public;
grant execute on function public.registrar_erro(text, text, text, text, text) to anon, authenticated;

-- Apaga registros com mais de 90 dias, para a tabela não crescer sem fim.
create or replace function public.limpar_erros_antigos()
returns void language sql security definer set search_path = ''
as $$ delete from public.erros_sistema where created_at < now() - interval '90 days'; $$;
revoke execute on function public.limpar_erros_antigos() from public, anon, authenticated;
select cron.schedule('direitogest-limpar-erros', '40 6 * * *', 'select public.limpar_erros_antigos()');
