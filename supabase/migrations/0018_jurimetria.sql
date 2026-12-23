-- Jurimetria: data de encerramento do processo, preenchida sozinha quando ele é encerrado ou arquivado.
alter table public.processos add column encerrado_em date;

create or replace function interno.marcar_encerramento()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.status in ('encerrado', 'arquivado') and new.encerrado_em is null
     and (tg_op = 'INSERT' or old.status is distinct from new.status) then
    new.encerrado_em := current_date;
  end if;
  return new;
end;
$$;
create trigger processos_marcar_encerramento before insert or update of status on public.processos
  for each row execute function interno.marcar_encerramento();
