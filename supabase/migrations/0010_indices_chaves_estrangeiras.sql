-- Voratissa — cria índice para toda chave estrangeira de uma coluna que ainda não tem
-- (alerta "unindexed foreign keys" do Performance Advisor). Evita varreduras completas
-- em exclusões em cascata e nos filtros por responsável, cliente, processo etc.

do $$
declare
  r record;
begin
  for r in
    select c.conrelid::regclass as tabela, a.attname as coluna, c.conrelid, c.conkey
    from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where c.contype = 'f' and n.nspname = 'public' and array_length(c.conkey, 1) = 1
      and not exists (
        select 1 from pg_index i
        where i.indrelid = c.conrelid and i.indkey[0] = c.conkey[1]
      )
  loop
    execute format('create index if not exists %I on %s (%I)',
                   left(replace(r.tabela::text, 'public.', '') || '_' || r.coluna || '_fk_idx', 63), r.tabela, r.coluna);
  end loop;
end;
$$;
