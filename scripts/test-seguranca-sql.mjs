import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';

// Testa a migração da revisão de segurança (20261219120000_seguranca.sql) num
// Postgres embutido (PGlite), por cima de todas as anteriores.
// Rodar: npm run test:sql
const dir = new URL('../supabase/migrations/', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, dir), 'utf8');
const db = new PGlite();
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'OK   ' : 'FALHA'} ${name}${cond ? '' : ' ' + extra}`);
const fails = async (sql, params = []) => {
  try {
    await db.query(sql, params);
    return null;
  } catch (e) {
    return e.message;
  }
};
const one = async (sql, params = []) => (await db.query(sql, params)).rows[0];

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
  -- como no Supabase: o RLS automático chega antes das migrações, aberto a todos
  create function public.rls_auto_enable() returns event_trigger language plpgsql as 'begin end';
`);
// todas as migrações, na ordem da data, como o Supabase aplica
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
for (const f of files) await db.exec(read(f));
await db.exec(read('20261219120000_seguranca.sql'));
ok('todas as migrações rodam, e a de segurança roda duas vezes', files.at(-1) === '20261219120000_seguranca.sql');

// ---------- funções que saíram ----------

ok('assistant_consent não existe mais', (await one(`select to_regprocedure('public.assistant_consent(boolean, text)') as f`)).f === null);
ok('assistant_take não existe mais', (await one(`select to_regprocedure('public.assistant_take()') as f`)).f === null);
const rls = await one(`select has_function_privilege('anon', 'public.rls_auto_enable()', 'execute') as a,
  has_function_privilege('authenticated', 'public.rls_auto_enable()', 'execute') as b`);
ok('ninguém chama o RLS automático pela API', !rls.a && !rls.b, JSON.stringify(rls));

// ---------- dados da conta ----------

const base = { full_name: 'Maria Silva', phone: '+5511996421873', terms_version: '2026-12-18.2', privacy_version: '2026-12-18.3', adult: true };
const signup = (meta) => fails(`insert into auth.users (email, raw_user_meta_data) values ('x@y.com', $1::jsonb)`, [JSON.stringify(meta)]);
ok('cadastro com os dados do app passa', (await signup(base)) === null);
ok('cadastro com versão fora do formato é recusado', /versão do termo/.test((await signup({ ...base, terms_version: '<script>' })) ?? ''));
ok('cadastro com dados enormes é recusado', /grandes demais/.test((await signup({ ...base, origem: 'x'.repeat(5000) })) ?? ''));
ok('cadastro antigo (versão sem número) passa', (await signup({ ...base, terms_version: '2026-10-27', privacy_version: '2026-11-06.2' })) === null);

const uid = (await one(`select id from auth.users order by email limit 1`)).id;
const update = (meta) =>
  fails(`update auth.users set raw_user_meta_data = $1::jsonb where id = $2`, [JSON.stringify(meta), uid]);
const count = async (doc) => Number((await one(`select count(*) as n from public.consents where user_id = $1 and document = $2`, [uid, doc])).n);

ok('aceitar a versão nova dos termos passa', (await update({ ...base, privacy_version: '2026-12-19' })) === null);
ok('versão nova vira uma linha de aceite', (await count('privacidade')) === 2, await count('privacidade'));
await update({ ...base, privacy_version: '2026-12-18.3' });
await update({ ...base, privacy_version: '2026-12-19' });
ok('ir e voltar entre versões já aceitas não cria linhas', (await count('privacidade')) === 2, await count('privacidade'));
ok('versão inválida na atualização é recusada', /versão do termo/.test((await update({ ...base, terms_version: '1' })) ?? ''));
ok('dados enormes na atualização são recusados', /grandes demais/.test((await update({ ...base, lixo: 'x'.repeat(5000) })) ?? ''));
ok('nome inválido continua recusado', /nome/.test((await update({ ...base, full_name: 'X' })) ?? ''));

// ---------- conexão com banco ----------

await db.exec(`set role authenticated`);
await db.exec(`select set_config('request.jwt.claim.sub', '${uid}', false)`);
const link = (id) => fails(`select public.bank_link($1, 'Nubank', '2026-12-18', array['ACCOUNT'])`, [id]);
ok('identificador da Polp passa', (await link('a1B2-c3_d4')) === null);
ok('identificador com caracteres estranhos é recusado', /conexão inválida/.test((await link("x'; drop table x;--")) ?? ''));
ok('identificador vazio é recusado', /conexão inválida/.test((await link('')) ?? ''));
for (let i = 2; i <= 20; i++) await link(`item-${i}`);
ok('20 conexões novas no mesmo dia passam', Number((await one(`select count(*) as n from public.bank_connections`)).n) === 20);
ok('a 21ª conexão nova do dia é recusada', /demais hoje/.test((await link('item-21')) ?? ''));
ok('reconectar uma que já existe continua liberado', (await link('item-5')) === null);
await db.exec(`reset role`);
await db.exec(`update public.bank_connections set created_at = now() - interval '2 days'`);
await db.exec(`set role authenticated`);
ok('no dia seguinte, conecta de novo', (await link('item-21')) === null);
await db.exec(`reset role`);

console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FALHA')).length;
console.log(`\n${results.length - failed} de ${results.length} conferências de segurança certas.`);
if (failed) process.exit(1);
