# Backup e recuperação do sistema da oficina

O sistema guarda tudo em dois lugares na Cloudflare:
- **banco `oficina-3m` (D1):** clientes, veículos, OS, caixa, notas, usuários;
- **arquivos `oficina-3m-midia` (R2):** fotos e vídeos das OS.

Existem **quatro redes de proteção**, da mais simples para a mais completa.

## 1. Backup diário automático (no computador)

- **O que faz:** o script `scripts/backup/backup.mjs` copia o banco inteiro e as fotos novas.
- **Quando roda:** todo dia às 12:30, pelo Agendador de Tarefas do Windows (tarefa **"Backup sistema 3M"**). Se o computador estiver desligado nessa hora, roda assim que ligar.
- **Onde fica:** `C:\SITES\Dados oficina\Backup do sistema\`, de propósito fora da pasta do projeto, porque tem dados de clientes:
  - `banco\AAAA-MM-DD_HHMM.sql`: cópia completa do banco; dá para recriar tudo com ela;
  - `fotos\os\...`: fotos e vídeos (só baixa o que ainda não tem);
  - `backup.log`: uma linha por backup, com OK ou ERRO;
  - `ULTIMO-BACKUP.txt`: quando foi o último e o que tinha.
- **Quanto tempo guarda:** todas as cópias dos últimos 60 dias e, das mais antigas, a primeira de cada mês.
- **Rodar na mão:** dois cliques em `scripts\backup\backup.cmd`.
- **Instalar a agenda em outro computador:**
  ```powershell
  powershell -ExecutionPolicy Bypass -File scripts\backup\agendar.ps1
  ```
- **É seguro:** o backup **só lê** da Cloudflare; nunca grava no banco.

> ⚠️ **Importante:** se o computador quebrar ou for roubado, os backups vão junto. Copie a pasta `Backup do sistema` de vez em quando para um pen drive, ou deixe-a sincronizada no Google Drive.

## 2. Backup antes de cada publicação

- **Como funciona:** toda vez que uma mudança no sistema é publicada (`git push`), o backup roda antes.
- **Se o backup falhar:** a publicação é cancelada.
- **Onde fica:** o arquivo é o `.git/hooks/pre-push`, com uma cópia em `scripts/backup/pre-push`.
- **Em outro computador:** instale com `cp scripts/backup/pre-push .git/hooks/pre-push`.

## 3. Volta no tempo da Cloudflare (Time Travel)

- **O que é:** o banco D1 guarda o histórico dos **últimos 30 dias** e pode voltar a **qualquer minuto** desse período. Conferido em 30/11/2026.
- **Quando usar:** um erro apagou ou estragou muita coisa e é preciso voltar o banco inteiro para antes do erro.
- **Atenção:**
  - volta o banco **inteiro**: o que foi lançado depois do horário escolhido some;
  - só fazer com o dono decidindo o horário;
  - **antes**, rodar um backup (item 1), para guardar o que foi lançado depois.
- **Passo a passo:**
  ```powershell
  # 1. ver qual ponto existe para o horário (só consulta, horário em UTC = Brasília + 3h)
  npx wrangler d1 time-travel info oficina-3m --timestamp=2026-11-30T15:00:00Z
  # 2. voltar (o comando mostra o "bookmark" anterior, para desfazer a volta se precisar)
  npx wrangler d1 time-travel restore oficina-3m --timestamp=2026-11-30T15:00:00Z
  ```
- **Arrependeu da volta?** Rode `restore` de novo com o bookmark que o comando mostrou.

## 4. Recuperar de um arquivo de backup (.sql)

**Quando usar:** o problema é mais antigo que 30 dias, ou só um pedaço precisa voltar.

1. Criar um banco **separado** e carregar nele a cópia, sem mexer no banco da oficina:
   ```powershell
   npx wrangler d1 create oficina-3m-recuperado
   npx wrangler d1 execute oficina-3m-recuperado --remote --file="C:\SITES\Dados oficina\Backup do sistema\banco\2026-11-30_1230.sql"
   ```
2. Conferir os dados no banco recuperado (consultas `SELECT`).
3. Decidir com o dono:
   - copiar de volta só o que se perdeu (uma OS, um cliente); ou
   - trocar o banco do site: no painel do Cloudflare Pages, Settings → Bindings → `DB`.

**Fotos:** uma foto perdida volta com:
```powershell
npx wrangler r2 object put oficina-3m-midia/os/NOME.jpg --remote --file="C:\SITES\Dados oficina\Backup do sistema\fotos\os\NOME.jpg"
```

O botão **Exportar** dentro do sistema continua existindo, mas não substitui estes backups: ele não traz fotos nem notas fiscais.

## Sistema de teste (sem risco para a oficina)

`scripts/teste/criar-banco-teste.mjs` cria um banco **só no computador**, com clientes e OS inventados:
- usuário `teste`, senha `teste1234`;
- usuário `mecanico`, senha `teste1234`.

O sistema de teste sobe com o "gestao-teste" do `.claude/launch.json`. Toda mudança deve ser testada nele antes de ir para a oficina.

> ⚠️ Em 30/11/2026 o motor local da Cloudflare (workerd) travou neste computador, inclusive com um teste mínimo. O provável é o Windows estar com o Visual C++ Redistributable antigo (14.21, de 2019). Depois de instalar o mais novo, pelo site da Microsoft, rode o script de novo.
