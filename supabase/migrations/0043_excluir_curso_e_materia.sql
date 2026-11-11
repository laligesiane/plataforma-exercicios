-- Excluir curso e matéria de verdade.
-- Rodar uma vez no SQL Editor do Supabase. Pode rodar antes ou depois do merge
-- (o site funciona com ou sem ela), e rodar de novo não faz mal.
--
-- 1. Apagar um curso agora apaga também as matérias dele e os resumos dessas matérias
--    (antes as matérias ficavam soltas em "Sem curso").
-- 2. apagar_materia() e apagar_curso(): o site apaga tudo numa chamada só, conferindo
--    que a matéria/curso é mesmo do aluno logado, e recebe um erro claro se nada foi apagado
--    (antes um erro passava em silêncio e a matéria continuava lá).
-- 3. As regras de "aluno apaga" são recriadas, para garantir que existem no banco.

alter table public.materia drop constraint if exists materia_curso_id_fkey;
alter table public.materia
  add constraint materia_curso_id_fkey foreign key (curso_id) references public.curso (id) on delete cascade;

drop policy if exists "aluno apaga seus cursos" on public.curso;
create policy "aluno apaga seus cursos" on public.curso for delete
  using (aluno_id = (select auth.uid()));

drop policy if exists "aluno apaga suas matérias" on public.materia;
create policy "aluno apaga suas matérias" on public.materia for delete
  using (aluno_id = (select auth.uid()));

drop policy if exists "aluno apaga seus resumos" on public.resumo;
create policy "aluno apaga seus resumos" on public.resumo for delete
  using (materia_id is not null and autor_id = (select auth.uid()));

-- Apaga a matéria e os resumos dela. Devolve quantos resumos foram junto.
create or replace function public.apagar_materia(alvo uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  resumos int;
begin
  if eu is null then
    raise exception 'sem_login';
  end if;
  if not exists (select 1 from public.materia where id = alvo and aluno_id = eu) then
    raise exception 'materia_nao_encontrada';
  end if;

  delete from public.resumo where materia_id = alvo;
  get diagnostics resumos = row_count;
  delete from public.materia where id = alvo and aluno_id = eu;
  return resumos;
end;
$$;

-- Apaga o curso, as matérias dele e os resumos dessas matérias. Devolve quantas matérias foram junto.
create or replace function public.apagar_curso(alvo uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  eu uuid := auth.uid();
  materias int;
begin
  if eu is null then
    raise exception 'sem_login';
  end if;
  if not exists (select 1 from public.curso where id = alvo and aluno_id = eu) then
    raise exception 'curso_nao_encontrado';
  end if;

  delete from public.resumo
    where materia_id in (select id from public.materia where curso_id = alvo and aluno_id = eu);
  delete from public.materia where curso_id = alvo and aluno_id = eu;
  get diagnostics materias = row_count;
  delete from public.curso where id = alvo and aluno_id = eu;
  return materias;
end;
$$;

revoke execute on function public.apagar_materia(uuid) from public, anon;
revoke execute on function public.apagar_curso(uuid) from public, anon;
grant execute on function public.apagar_materia(uuid) to authenticated;
grant execute on function public.apagar_curso(uuid) to authenticated;
