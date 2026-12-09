-- Voratissa — endurecimento das permissões de funções (alertas do Security Advisor).
-- Funções SECURITY DEFINER não ficam executáveis por visitantes anônimos, exceto
-- as das páginas públicas (agendamento, triagem e assinatura por link).

do $$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as assinatura, p.proname
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prosecdef
  loop
    execute format('revoke execute on function %s from public, anon', f.assinatura);
    if f.proname in ('pagina_publica', 'agendar_publico', 'enviar_triagem', 'assinatura_por_token', 'assinar_por_token') then
      execute format('grant execute on function %s to anon, authenticated', f.assinatura);
    elsif f.proname in ('criar_escritorio_teste', 'vincular_convite', 'ingerir_andamentos', 'ingerir_publicacao', 'consumir_rate_limit') then
      execute format('revoke execute on function %s from authenticated', f.assinatura);
      execute format('grant execute on function %s to service_role', f.assinatura);
    else
      execute format('grant execute on function %s to authenticated', f.assinatura);
    end if;
  end loop;
end;
$$;

-- Novas funções não nascem executáveis por anônimos.
alter default privileges in schema public revoke execute on functions from public, anon;

comment on table public.rate_limits is 'Sem políticas de propósito: só a service role (Edge Functions) lê e escreve.';
