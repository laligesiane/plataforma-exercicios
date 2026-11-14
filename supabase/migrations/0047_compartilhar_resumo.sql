-- Aluno compartilha um resumo seu por link: quem abre o link e entrou na Repasa (aluno ou professor)
-- vê o resumo, joga os jogos dele e pode salvar uma cópia. Sem o link, o resumo continua só do aluno.
-- Rodar uma vez no SQL Editor do Supabase ANTES do merge, depois da 0046. Pode rodar de novo sem erro.

-- A chave do link (aleatória). Vazia = não compartilhado. "Parar de compartilhar" apaga a chave,
-- e o link antigo deixa de funcionar na hora.
alter table public.resumo add column if not exists link_compartilhado uuid;
create unique index if not exists resumo_link_compartilhado_idx on public.resumo (link_compartilhado) where link_compartilhado is not null;

-- O resumo de um link, só para quem entrou na conta. Só resumos pessoais (de matéria) saem por link:
-- os resumos de turma já têm as opções do professor (rascunho, turma ou público).
-- Junta o nome de quem compartilhou e o nome da matéria (que continuam fechados nas outras tabelas).
-- Não devolve o id de quem compartilhou: só diz se quem está vendo é o próprio autor.
drop function if exists public.resumo_compartilhado(uuid);
create function public.resumo_compartilhado(chave uuid)
returns table (
  id uuid,
  titulo text,
  texto text,
  conteudo jsonb,
  mapa jsonb,
  cor text,
  atualizado_em timestamptz,
  sou_autor boolean,
  autor_nome text,
  materia_nome text
)
language sql
stable
security definer
set search_path = ''
as $$
  select r.id, r.titulo, r.texto, r.conteudo, r.mapa, r.cor, r.atualizado_em, r.autor_id = (select auth.uid()), p.nome, m.nome
  from public.resumo r
  left join public.perfil p on p.id = r.autor_id
  left join public.materia m on m.id = r.materia_id
  where r.link_compartilhado = chave and r.materia_id is not null and (select auth.uid()) is not null;
$$;

revoke execute on function public.resumo_compartilhado(uuid) from public, anon;
grant execute on function public.resumo_compartilhado(uuid) to authenticated;
