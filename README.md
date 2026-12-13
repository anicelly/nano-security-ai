# Nano Security AI

Protótipo de uma central de operações de segurança (SOC) para explorar indicadores, priorizar alertas e apresentar relatórios com dados simulados.

Criado por **Anicely Cruz**.

## Roteiro de demonstração

1. Abra o dashboard e identifique quais alertas merecem atenção primeiro.
2. Consulte o painel administrativo para conhecer as regras de risco e os dispositivos cadastrados.
3. Gere um relatório em PDF e compare os indicadores com o painel.

A demonstração usa Node.js 24 ou superior, Express e SQLite. O acesso de exemplo é destinado a testes locais com dados fictícios.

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
