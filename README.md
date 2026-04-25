# Namelis Ops - SaaS para Laboratorio de Protese Dentaria

Projeto de portfolio para demonstrar a arquitetura e os fluxos principais de uma plataforma SaaS para laboratorio de protese dentaria.

O repositorio inclui:

- Demo navegavel em Vite/TypeScript.
- Blueprint backend em Laravel, com models, controllers, services, routes, migrations e testes.
- Documentacao de arquitetura, banco de dados, API, seguranca, deploy e proposta por fases.
- Capturas desktop/mobile para apresentacao.

> Status: projeto demonstrativo/portfolio. A camada frontend roda localmente e compila para deploy estatico. O backend em Laravel esta estruturado como blueprint tecnico para evolucao para MVP real.

## Demo

```bash
npm install
npm run dev
```

Depois abra:

```text
http://127.0.0.1:5173/
```

Build:

```bash
npm run build
```

Deploy estatico:

- Build command: `npm run build`
- Publish directory: `dist`
- Base directory, se o repositorio tiver mais pastas: `projeto odontologico`

## Funcionalidades demonstradas

- Roles: Admin, Dentista, Laboratorio e Estafeta.
- Odontograma SVG interativo com numeracao FDI.
- Criacao de pedido com arvore dinamica de categoria, material, cor, montagem e finalizacao.
- Fluxo de impressao digital e impressao fisica.
- Ordem de recolha para estafeta.
- Documento de transporte A4 dobravel com codigo de barras ilustrativo.
- PWA mobile do estafeta com rota e simulacao de scan.
- Painel do dentista com estados, preco estimado e mensagens por caso.
- Painel do laboratorio com fila de producao, tecnico, anexos, notas e lotes.
- Base para faturacao, SAF-T, certificado CE, RGPD e audit log.

## Stack proposta para MVP real

- Backend: Laravel 13, PHP 8.3+.
- Autenticacao: Laravel Breeze/Sanctum.
- Frontend MVP: Blade + Livewire + Alpine.js.
- Banco: PostgreSQL ou MySQL.
- Arquivos: Laravel Filesystem, storage local/S3 compativel.
- PDF: geracao server-side com DomPDF/mPDF.
- Codigo de barras/QR: geracao server-side em PHP.
- PWA estafeta: web app mobile com ZXing/QuaggaJS.
- Deploy: VPS Linux, Nginx, SSL Let's Encrypt, filas e backups.

## Estrutura

```text
.
├── src/                         # Demo front-end Vite/TypeScript
├── public/                      # Manifest, service worker e assets
├── backend/                     # Blueprint Laravel do MVP
│   ├── app/
│   ├── database/migrations/
│   ├── routes/
│   └── tests/
├── docs/                        # Documentacao tecnica e proposta
├── netlify.toml                 # Deploy estatico do demo
└── README.md
```

## Documentacao

- [Arquitetura](docs/architecture.md)
- [Modelo de dados](docs/database.md)
- [API OpenAPI](docs/openapi.yaml)
- [Escopo do MVP](docs/mvp-scope.md)
- [Seguranca e compliance](docs/security-compliance.md)
- [Deploy](docs/deploy.md)
- [Proposta ao cliente](docs/client-proposal.md)
- [Publicacao no GitHub](docs/github-setup.md)

## Screenshots

![Desktop](namelis-prototype-desktop.png)

![Mobile](namelis-prototype-mobile.png)

## Como usar no GitHub

1. Crie um repositorio novo.
2. Suba o conteudo desta pasta.
3. No README, substitua os links de demo/GitHub pelos seus links reais.
4. Publique o demo no Netlify usando `dist`.
5. Use `docs/client-proposal.md` como base para responder ao cliente.
