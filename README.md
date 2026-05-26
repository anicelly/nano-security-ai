# Nano Security AI

Central SOC futurista para demonstracoes comerciais de seguranca com IA.

Criado por **Anicely Cruz**.

## Visao geral

Nano Security AI e uma experiencia de monitoramento inteligente com dashboard,
alertas, mapa de ameacas, modulo de IA, relatorio imprimivel, notificacoes
simuladas e configuracao de cliente. O projeto foi preparado para ser vendido
como prototipo premium, MVP comercial ou base para um sistema customizado.

## Funcionalidades

- Landing page comercial responsiva.
- Login demo com usuario `admin` e senha `admin123`.
- Backend Node.js com API para auth, dashboard, alertas, relatorios,
  configuracoes e notificacoes.
- Banco SQLite local em `data/nano-security.sqlite`, com JSONs usados como seed.
- Dashboard SOC com KPIs, graficos, terminal e mapa de ameacas.
- Demo guiada para apresentacao em reuniao.
- Personalizacao de nome do produto, cliente, segmento e canal de alerta.
- Relatorio PDF gerado pelo backend.
- Painel admin para usuarios, dispositivos e regras de risco.
- JWT assinado e hash de senha para novos usuarios.
- Notificacao via Telegram ou webhook de e-mail quando configurado.
- Pagina de proposta comercial em `proposta.html`.

## Como executar

No Windows, voce pode abrir:

```txt
iniciar-projeto.bat
```

Depois acesse:

```txt
http://localhost:3021
```

Ou pelo terminal:

```bash
npm install
npm start
```

Acesse:

```txt
http://localhost:3000
```

Se a porta 3000 estiver ocupada:

```bash
$env:PORT="3001"; npm start
```

## Deploy no Render

Crie um **Web Service** conectado ao repositorio GitHub.

Configuracao:

```txt
Build Command: npm install
Start Command: npm start
```

Variaveis de ambiente recomendadas:

```txt
JWT_SECRET=coloque-um-segredo-forte
CLIENT_ORIGIN=*
```

O arquivo `render.yaml` ja deixa o projeto pronto para Blueprint/Deploy pelo Render.

Observacao: no plano gratis, o banco SQLite local pode ser recriado em redeploys. Para vender como producao, use Supabase ou Neon PostgreSQL.

## Rotas principais

- `GET /api/status`
- `POST /api/auth/login`
- `GET /api/security/dashboard`
- `POST /api/security/risk/analyze`
- `POST /api/security/reports`
- `GET /api/settings`
- `PUT /api/settings`
- `POST /api/notifications`
- `GET /api/admin/overview`
- `POST /api/admin/users`
- `POST /api/admin/devices`
- `POST /api/admin/rules`

## Venda

Use `docs/venda.md` para roteiro comercial e `proposta.html` para uma proposta
visual que pode ser salva como PDF.

## Proximos upgrades reais

- Migrar SQLite local para PostgreSQL ou MongoDB quando houver multiempresa.
- Criar CRUD de edicao/exclusao no painel admin.
- Integrar WhatsApp oficial.
- Publicar front e backend em producao.
