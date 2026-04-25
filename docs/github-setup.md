# Publicacao no GitHub

## Passo a passo

```bash
git init
git add .
git commit -m "Initial Namelis SaaS portfolio project"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/namelis-ops-saas.git
git push -u origin main
```

## Antes de publicar

- Substituir links placeholder no `README.md`.
- Subir o demo no Netlify.
- Atualizar `docs/client-proposal.md` com:
  - link do GitHub;
  - link do Netlify;
  - preco/prazo final que pretende apresentar.
- Nao commitar `node_modules`, `dist`, `.env` ou credenciais.

## Sugestao de descricao do repositorio

```text
SaaS prototype and Laravel blueprint for dental laboratory operations: odontogram orders, courier PWA, production queue, transport PDFs, audit logs and compliance docs.
```

## Topics sugeridos

- laravel
- saas
- dental
- pwa
- livewire
- healthcare
- logistics
- pdf-generation
- audit-log
- portfolio
