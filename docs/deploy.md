# Deploy

## Demo estatico

O demo em Vite pode ser publicado no Netlify.

Configuracao:

- Build command: `npm run build`
- Publish directory: `dist`
- Node: 22

O arquivo `netlify.toml` ja contem essa configuracao.

## MVP Laravel em VPS

Infra recomendada:

- Ubuntu LTS
- Nginx
- PHP 8.3+
- PostgreSQL ou MySQL
- Redis para filas/cache
- Supervisor para queue workers
- SSL Let's Encrypt
- Backups diarios

## Passos gerais

```bash
git clone <repo>
cd backend
composer install --no-dev --optimize-autoloader
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

## Variaveis importantes

- `APP_URL`
- `DB_*`
- `FILESYSTEM_DISK`
- `MAIL_*`
- `QUEUE_CONNECTION`
- `INVOICE_PROVIDER`
- `INVOICE_API_KEY`

## CI sugerido

Em cada pull request:

```bash
composer test
npm run build
```

## Observacao

O diretorio `backend/` neste repositorio e um blueprint tecnico. Para producao, deve ser inicializado como aplicacao Laravel completa e receber dependencias via Composer.
