-- Baiu: revisão de segurança (19/12/2026). Vem depois de 20261218120000_conexao_openai.sql.
--
-- 1. A conversa com a IA saiu do app (18/12): as funções dela deixam de
--    existir, para ninguém chamá-las pela API. A tabela assistant_usage fica,
--    fechada como antes (ninguém lê nem grava pela API).
-- 2. rls_auto_enable, do RLS automático do Supabase, roda sozinho quando uma
--    tabela é criada. Ninguém precisa chamá-lo pela API.
-- 3. Os dados da conta (nome, celular, versões dos termos) têm tamanho máximo
--    e versões no formato do app: ninguém guarda lixo na própria conta.
-- 4. Aceitar de novo a mesma versão de um termo não cria outra linha.
-- 5. bank_link: identificador no formato da Polp e no máximo 20 conexões
--    novas por pessoa por dia, para ninguém encher o banco chamando direto.

-- ---------- 1. funções da conversa com a IA ----------

drop function if exists public.assistant_consent(boolean, text);
drop function if exists public.assistant_take();

-- ---------- 2. RLS automático ----------

do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke all on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;

-- ---------- 3. dados da conta ----------

create or replace function public.baiu_valid_version(v text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  -- data do texto, com um número opcional quando o texto muda duas vezes no mesmo dia
  select v is not null and v ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}(\.[0-9]{1,3})?$';
$$;

create or replace function public.baiu_check_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  -- só confere quando os dados da pessoa mudam; logins e renovações passam direto
  if tg_op = 'UPDATE' and new.raw_user_meta_data is not distinct from old.raw_user_meta_data then
    return new;
  end if;

  -- os dados de uma conta de verdade ocupam uns 300 bytes
  if pg_column_size(m) > 4096 then
    raise exception 'baiu: dados da conta grandes demais' using errcode = '22023';
  end if;
  if not public.baiu_valid_name(m ->> 'full_name') then
    raise exception 'baiu: nome inválido' using errcode = '22023';
  end if;
  if not public.baiu_valid_phone(m ->> 'phone') then
    raise exception 'baiu: celular inválido' using errcode = '22023';
  end if;
  if (m ? 'terms_version' and not public.baiu_valid_version(m ->> 'terms_version'))
    or (m ? 'privacy_version' and not public.baiu_valid_version(m ->> 'privacy_version')) then
    raise exception 'baiu: versão do termo inválida' using errcode = '22023';
  end if;

  if tg_op = 'INSERT' then
    if coalesce(m ->> 'terms_version', '') = ''
      or coalesce(m ->> 'privacy_version', '') = ''
      or coalesce(m ->> 'adult', '') <> 'true' then
      raise exception 'baiu: aceites ausentes' using errcode = '22023';
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.baiu_check_user() from public, anon, authenticated;

-- ---------- 4. aceites repetidos ----------

create or replace function public.baiu_record_new_consents()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  o jsonb := coalesce(old.raw_user_meta_data, '{}'::jsonb);
begin
  -- a primeira vez que a pessoa aceita cada versão fica registrada; aceitar de novo a mesma não repete a linha
  if coalesce(m ->> 'terms_version', '') <> '' and m ->> 'terms_version' is distinct from o ->> 'terms_version'
    and not exists (select 1 from public.consents c
                    where c.user_id = new.id and c.document = 'termos' and c.version = m ->> 'terms_version') then
    insert into public.consents (user_id, document, version) values (new.id, 'termos', m ->> 'terms_version');
  end if;
  if coalesce(m ->> 'privacy_version', '') <> '' and m ->> 'privacy_version' is distinct from o ->> 'privacy_version'
    and not exists (select 1 from public.consents c
                    where c.user_id = new.id and c.document = 'privacidade' and c.version = m ->> 'privacy_version') then
    insert into public.consents (user_id, document, version) values (new.id, 'privacidade', m ->> 'privacy_version');
  end if;
  return new;
end;
$$;

revoke all on function public.baiu_record_new_consents() from public, anon, authenticated;

-- ---------- 5. conexão com banco ----------

-- Igual à de 20261105120000_config.sql, com o formato do identificador e o limite do dia.
create or replace function public.bank_link(item_id text, institution text, version text, products text[] default '{}')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'baiu: não autenticado' using errcode = '42501';
  end if;
  if bank_link.version is distinct from (select c.bank_consent_version from public.baiu_config c) then
    raise exception 'baiu: versão do termo desatualizada' using errcode = '22023';
  end if;
  if bank_link.item_id is null or bank_link.item_id !~ '^[A-Za-z0-9_-]{1,100}$' then
    raise exception 'baiu: conexão inválida' using errcode = '22023';
  end if;
  -- reconectar a mesma não conta; conexões novas, no máximo 20 por dia
  if not exists (select 1 from public.bank_connections b where b.user_id = uid and b.item_id = bank_link.item_id)
    and (select count(*) from public.bank_connections b
         where b.user_id = uid and b.created_at > now() - interval '1 day') >= 20 then
    raise exception 'baiu: conexões demais hoje' using errcode = '54000';
  end if;
  insert into public.bank_connections as b (user_id, item_id, institution, products)
    values (uid, bank_link.item_id, left(coalesce(bank_link.institution, ''), 120), coalesce(bank_link.products, '{}'))
    on conflict on constraint bank_connections_pkey do update
      set institution = excluded.institution, products = excluded.products, revoked_at = null;
  if not exists (
    select 1 from public.consents c
    where c.user_id = uid and c.document = 'conexao_bancaria' and c.reference = bank_link.item_id and c.revoked_at is null
  ) then
    insert into public.consents (user_id, document, version, reference)
      values (uid, 'conexao_bancaria', bank_link.version, bank_link.item_id);
  end if;
end;
$$;

revoke all on function public.bank_link(text, text, text, text[]) from public, anon;
grant execute on function public.bank_link(text, text, text, text[]) to authenticated;
