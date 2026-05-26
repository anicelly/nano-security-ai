# Deploy do Nano Security AI

## Opcao simples

Suba o projeto em um servico Node.js como Render, Railway ou VPS.

Comando de start:

```bash
npm start
```

## Render

Tipo de servico:

```txt
Web Service
```

Repositorio:

```txt
Seu repositorio GitHub do nano-security-ai
```

Build Command:

```bash
npm install
```

Start Command:

```bash
npm start
```

Variaveis recomendadas:

```txt
PORT=3000
CLIENT_ORIGIN=https://seu-dominio.com
JWT_SECRET=troque-este-segredo-em-producao
TELEGRAM_BOT_TOKEN=token-do-bot
TELEGRAM_CHAT_ID=id-do-chat
EMAIL_WEBHOOK_URL=https://seu-webhook-de-email
```

## Front e backend juntos

O backend ja serve os arquivos HTML, CSS e JS da raiz do projeto. Por isso,
um unico deploy Node.js consegue entregar:

- landing page;
- login;
- dashboard;
- proposta comercial;
- API.

## Banco de dados

Em ambiente local, a API cria `data/nano-security.sqlite` automaticamente e usa
os arquivos JSON como dados iniciais. Em producao, preserve a pasta `data` se
quiser manter os dados entre reinicios.

No plano gratis do Render, trate o SQLite como banco de demonstracao. Para dados
persistentes de cliente, migre para Supabase ou Neon PostgreSQL.

## Checklist antes de vender

- Trocar dados demo pelo nome do cliente.
- Testar login com `admin/admin123`.
- Rodar a demo guiada.
- Gerar relatorio e salvar como PDF.
- Abrir `proposta.html` e exportar a proposta.
- Configurar `JWT_SECRET` antes de vender como sistema hospedado.
- Configurar Telegram ou webhook de e-mail se quiser notificacoes reais.
- Definir valor de setup e mensalidade de suporte.
