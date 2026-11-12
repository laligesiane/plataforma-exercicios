-- Página do professor: modelo de layout (posição da foto) e mensagem pronta do botão de WhatsApp.
-- Rodar uma vez no SQL Editor do Supabase ANTES do merge, depois da 0044. Pode rodar de novo sem erro.

alter table public.pagina_professor
  add column if not exists modelo text not null default 'classico',
  add column if not exists mensagem_whatsapp text not null default '';

alter table public.pagina_professor
  drop constraint if exists pagina_professor_modelo_check,
  drop constraint if exists pagina_professor_mensagem_whatsapp_check;

alter table public.pagina_professor
  add constraint pagina_professor_modelo_check check (modelo in ('classico', 'lateral', 'capa', 'minimalista')),
  -- Vazia = a página usa a mensagem padrão no idioma de quem visita.
  add constraint pagina_professor_mensagem_whatsapp_check check (char_length(mensagem_whatsapp) <= 200);
