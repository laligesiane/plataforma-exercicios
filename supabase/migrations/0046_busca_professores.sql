-- Busca de professores: o professor escolhe aparecer numa lista que só alunos com conta na Repasa veem.
-- Rodar uma vez no SQL Editor do Supabase ANTES do merge, depois da 0045. Pode rodar de novo sem erro.

alter table public.pagina_professor add column if not exists na_busca boolean not null default false;

-- Lista da busca: só páginas no ar e com "aparecer na busca" marcado, e só para quem entrou na conta.
-- Junta a foto do perfil (que continua fechado) para não precisar de uma chamada por professor.
create or replace function public.professores_na_busca()
returns table (apelido text, nome text, destaque text, materias text, modalidade text, cidade text, cor text, foto text)
language sql
stable
security definer
set search_path = ''
as $$
  select pg.apelido, pg.nome, pg.destaque, pg.materias, pg.modalidade, pg.cidade, pg.cor, p.foto
  from public.pagina_professor pg
  join public.perfil p on p.id = pg.professor_id
  where pg.publicada and pg.na_busca and (select auth.uid()) is not null
  order by pg.atualizada_em desc
  limit 500;
$$;

revoke execute on function public.professores_na_busca() from public, anon;
grant execute on function public.professores_na_busca() to authenticated;
