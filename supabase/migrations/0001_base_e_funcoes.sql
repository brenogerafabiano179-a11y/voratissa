-- Voratissa — extensões e funções auxiliares
--
-- Mesmo padrão do Veliora: toda tabela de negócio tem escritorio_id e RLS.
-- As funções abaixo são SECURITY DEFINER com search_path fixo, para que as
-- políticas resolvam "a qual escritório o usuário pertence" sem recursão de
-- RLS em public.usuarios. São plpgsql (corpo validado só na chamada), por isso
-- podem ser criadas antes da tabela usuarios existir.

create extension if not exists pgcrypto with schema extensions;
create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;
create extension if not exists vector with schema extensions;

-- Schema interno: funções que não devem aparecer na API REST.
create schema if not exists interno;
revoke all on schema interno from public, anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Escritório do usuário autenticado (null se não for membro de nenhum).
create or replace function public.current_escritorio_id()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return (select u.escritorio_id from public.usuarios u where u.id = (select auth.uid()) and u.ativo);
end;
$$;

-- Perfil do usuário no escritório: socio, advogado, estagiario, financeiro, correspondente.
create or replace function public.current_perfil()
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return (select u.perfil from public.usuarios u where u.id = (select auth.uid()) and u.ativo);
end;
$$;

-- Equipe interna da Growthfy (painel /admin). Flag separada do perfil do
-- escritório, para não repetir a colisão corrigida no Veliora (0013).
create or replace function public.is_platform_admin()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((select u.is_platform_staff from public.usuarios u where u.id = (select auth.uid())), false);
end;
$$;

-- Atalho: o perfil atual está na lista?
create or replace function public.tem_perfil(p_perfis text[])
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return coalesce((select u.perfil = any (p_perfis) from public.usuarios u where u.id = (select auth.uid()) and u.ativo), false);
end;
$$;

-- Normaliza texto para busca (sem acento, minúsculo).
create or replace function public.normalizar(p_texto text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(extensions.unaccent('extensions.unaccent'::regdictionary, coalesce(p_texto, '')));
$$;

-- Só dígitos (CPF, CNPJ, número CNJ).
create or replace function public.so_digitos(p_texto text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select regexp_replace(coalesce(p_texto, ''), '\D', '', 'g');
$$;

comment on function public.current_escritorio_id is 'escritorio_id de auth.uid(); base do isolamento multi-tenant nas políticas RLS.';
comment on function public.is_platform_admin is 'True se auth.uid() é da equipe Growthfy (painel interno).';
