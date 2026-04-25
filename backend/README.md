# Backend Laravel Blueprint

Este diretorio descreve a implementacao backend proposta para o MVP real.

Ele foi estruturado como blueprint tecnico para GitHub/portfolio:

- `composer.json` com dependencias recomendadas.
- `routes/api.php` com endpoints principais.
- `app/Models` com entidades de dominio.
- `app/Enums` com estados e roles.
- `app/Services` com regras de negocio.
- `database/migrations` com modelo relacional inicial.
- `tests/Feature` com fluxos criticos.

## Para transformar em aplicacao Laravel real

```bash
composer create-project laravel/laravel backend
cd backend
composer require laravel/sanctum spatie/laravel-permission barryvdh/laravel-dompdf picqer/php-barcode-generator endroid/qr-code
```

Depois, migrar os arquivos deste blueprint para a aplicacao Laravel inicializada.

## Fluxos cobertos

- Criacao de pedido.
- Criacao automatica de transporte.
- Mudanca de estado por scan.
- Geracao de documento de transporte.
- Audit log.
- Producao e controlo de qualidade.
- Preparacao para faturacao/CE.
