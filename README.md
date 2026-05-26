# OrganizeJ

OrganizeJ é um projeto acadêmico de organização de rotina. Ele permite gerenciar tarefas, estudos, compromissos, perfil, checklist semanal e progresso geral.

## Tech Stack

- Frontend: HTML5, CSS3 e JavaScript puro
- Backend: Node.js com Express
- Banco de dados: SQLite local com `better-sqlite3`
- Segurança: Helmet, CORS por origem permitida e rate limit

## Páginas

1. `index.html` - Landing page
2. `login.html` - Login demonstrativo com sessão local
3. `pagina2.html` - Cadastro integrado com a API
4. `dashboard.html` - Resumo interno da rotina
5. `tarefas.html` - Gerenciador de tarefas
6. `estudos.html` - Rastreador de estudos
7. `compromissos.html` - Gerenciador de compromissos
8. `progresso.html` - Indicadores gerais
9. `perfil.html` - Editor de perfil
10. `checklist.html` - Checklist semanal

## Funcionalidades

- Cadastro real via `POST /api/cadastros`
- Login mockado no frontend
- Sessão local em `localStorage`
- Tarefas com adicionar, concluir e excluir
- Estudos com matéria, tópico e observações
- Compromissos com título, data e horário
- Perfil local com nome, e-mail e objetivo principal
- Checklist semanal persistente com itens customizados
- Dashboard e progresso com contadores automáticos

## Como Rodar o Frontend

Na raiz do projeto:

```powershell
python -m http.server 5500
```

Acesse:

```text
http://localhost:5500
```

## Como Rodar o Backend

Entre na pasta do backend:

```powershell
cd backend
npm install
npm run dev
```

A API roda em:

```text
http://localhost:4000
```

## Variáveis de Ambiente

Crie `backend/.env` com base em `backend/.env.example`:

```env
PORT=4000
DATABASE_FILE=./organizej.db
FRONTEND_URL=http://localhost:5500
```

## Como Testar a API

Health check:

```powershell
curl http://localhost:4000/api/health
```

Checar SQLite:

```powershell
curl http://localhost:4000/api/db-check
```

Criar cadastro:

```powershell
curl -X POST http://localhost:4000/api/cadastros `
  -H "Content-Type: application/json" `
  -d "{\"nome\":\"Usuário Teste\",\"email\":\"usuario.teste@example.com\",\"senha\":\"123456\"}"
```

Listar usuários sem expor senha:

```powershell
curl http://localhost:4000/api/usuarios
```

## Endpoints

- `GET /api/health`
- `GET /api/db-check`
- `GET /api/usuarios`
- `POST /api/cadastros`

## Segurança

- `helmet` configurado no Express
- `express-rate-limit` aplicado em `/api`
- Limite mais rígido em `POST /api/cadastros`
- `app.disable("x-powered-by")`
- CORS restrito ao `FRONTEND_URL`
- Senhas armazenadas com hash usando `bcryptjs`
- `GET /api/usuarios` não retorna `senha_hash`
- Erros da API não retornam stack trace

## Arquivos Ignorados

Os arquivos abaixo não devem ser versionados:

- `backend/.env`
- `backend/node_modules`
- `backend/organizej.db`
- `backend/organizej.db-shm`
- `backend/organizej.db-wal`

## Observações

- O projeto usa SQLite local.
- O login é demonstrativo e não usa JWT.
- As páginas internas usam `localStorage`.
- O cadastro continua integrado ao backend local.
