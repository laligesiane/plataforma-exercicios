# Backup do banco

O plano grátis do Supabase não guarda backup que dê para restaurar. Por isso o GitHub faz uma cópia do banco
toda semana (`.github/workflows/backup.yml`, modelo em `docs/backup-workflow.yml`), aos domingos às 3h da manhã (Brasília). Cada cópia fica 60 dias
guardada e só quem tem acesso ao repositório consegue baixar.

## Ligar (uma vez só)

0. No GitHub, abra o repositório › **Add file** › **Create new file**. No nome, escreva
   `.github/workflows/backup.yml`, cole todo o conteúdo de `docs/backup-workflow.yml` e clique em
   **Commit changes** (direto no main). O Claude não tem permissão para criar esse tipo de arquivo.
1. No Supabase, clique em **Connect** (no topo do projeto) e copie o endereço **Session pooler**
   (começa com `postgresql://postgres.` e termina com `:5432/postgres`). Não use o "Direct connection":
   o GitHub não consegue chegar nele.
2. Troque `[YOUR-PASSWORD]` pela senha do banco. Se não lembrar, gere outra em
   Project Settings › Database › Reset database password (o site não usa essa senha, então nada quebra).
3. No GitHub, abra o repositório › **Settings** › **Secrets and variables** › **Actions** ›
   **New repository secret**. Nome: `SUPABASE_DB_URL`. Valor: o endereço do passo 2.
4. Abra a aba **Actions** › **Backup do banco** › **Run workflow** para testar. Em 1 ou 2 minutos deve
   aparecer um círculo verde e, dentro da execução, um arquivo em **Artifacts**.

## O que entra

- Todas as tabelas da Repasa (turmas, atividades, resumos, respostas, agenda...).
- As contas de login (schema `auth`).
- A lista de arquivos enviados (schema `storage`). As imagens, áudios e PDFs em si **não** entram:
  eles ficam no Storage do Supabase.

## Restaurar

Só em caso de perda de dados. Baixe o arquivo em Actions › execução › Artifacts, descompacte e rode,
com o endereço do banco de destino:

```
pg_restore --no-owner --no-privileges --clean --if-exists -d "ENDERECO_DO_BANCO" repasa-AAAA-MM-DD.dump
```

Para recuperar só uma tabela, acrescente `--table=nome_da_tabela`. Na dúvida, peça ajuda antes de rodar:
`--clean` apaga o que está no banco de destino antes de copiar.
