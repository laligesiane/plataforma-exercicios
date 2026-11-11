-- Idioma do e-mail do código de entrar: o modelo do Supabase só enxerga os metadados da conta (auth.users),
-- não a tabela perfil. Daqui para frente o site grava os dois juntos ao trocar o idioma; esta migração copia
-- o idioma de quem já tinha trocado antes. Rodar uma vez no SQL Editor do Supabase. Pode rodar de novo sem erro.

update auth.users u
set raw_user_meta_data = coalesce(u.raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('idioma', p.idioma)
from public.perfil p
where p.id = u.id
  and p.idioma in ('pt', 'es', 'en')
  and coalesce(u.raw_user_meta_data ->> 'idioma', '') <> p.idioma;
