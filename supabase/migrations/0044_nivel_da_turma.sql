-- Nível da turma de idioma (A1 a C2, padrão do Quadro Europeu). Opcional; turmas de matéria ficam sem nível.
alter table public.turma add column if not exists nivel text;

alter table public.turma drop constraint if exists turma_nivel_valido;
alter table public.turma add constraint turma_nivel_valido
  check (nivel is null or nivel in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'));
