-- Avisos para a equipe Growthfy no sino de notificações: novo cadastro, assinatura, pagamento
-- pendente, cancelamento, teste encerrado sem assinatura e troca de plano.

create or replace function interno.avisar_equipe_growthfy(p_titulo text, p_corpo text, p_tipo text, p_metadados jsonb default '{}')
returns void language sql security definer set search_path = ''
as $$
  insert into public.notificacoes (escritorio_id, usuario_id, tipo, titulo, corpo, link, metadados)
  select u.escritorio_id, u.id, p_tipo, p_titulo, left(p_corpo, 200), '/growthfy', p_metadados
  from public.usuarios u
  where u.is_platform_staff and u.ativo and u.escritorio_id is not null;
$$;
revoke execute on function interno.avisar_equipe_growthfy(text, text, text, jsonb) from public, anon, authenticated;

create or replace function interno.avisos_escritorio()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_plano text := coalesce((select p.nome from public.planos p where p.id = new.plano), new.plano);
  v_meta jsonb := jsonb_build_object('escritorio_id', new.id);
begin
  if tg_op = 'INSERT' then
    perform interno.avisar_equipe_growthfy('Novo cadastro', new.nome || ' começou o teste grátis · ' || v_plano, 'growthfy_cadastro', v_meta);
    return new;
  end if;

  if new.status is distinct from old.status then
    if new.status = 'active' then
      perform interno.avisar_equipe_growthfy('Nova assinatura', new.nome || ' assinou o ' || v_plano, 'growthfy_assinatura', v_meta);
    elsif new.status = 'past_due' then
      perform interno.avisar_equipe_growthfy('Pagamento pendente', new.nome || ' está com pagamento em atraso · ' || v_plano, 'growthfy_pagamento', v_meta);
    elsif new.status in ('inactive', 'suspended') and old.status = 'trialing' then
      perform interno.avisar_equipe_growthfy('Teste encerrado sem assinatura', new.nome || ' terminou os 7 dias sem assinar. Bom momento para um contato.', 'growthfy_teste_fim', v_meta);
    elsif new.status in ('inactive', 'suspended') then
      perform interno.avisar_equipe_growthfy('Assinatura encerrada', new.nome || ' saiu do ' || v_plano, 'growthfy_cancelamento', v_meta);
    end if;
  elsif new.plano is distinct from old.plano and new.status = 'active' then
    perform interno.avisar_equipe_growthfy('Troca de plano', new.nome || ' passou para o ' || v_plano, 'growthfy_plano', v_meta);
  end if;
  return new;
end;
$$;

create trigger escritorios_avisos_growthfy
  after insert or update of status, plano on public.escritorios
  for each row execute function interno.avisos_escritorio();
