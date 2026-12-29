# Football Shirt Database (Laravel 11+ API + React/Vite)

## 1. Backend
```bash
composer create-project laravel/laravel shirt-api
cd shirt-api
php artisan install:api
# copy everything inside ./backend of this project into shirt-api (merge folders, overwrite routes/api.php)
php artisan migrate
php artisan storage:link
php artisan serve          # http://127.0.0.1:8000
```

## 2. Frontend
```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```
Vite proxies `/api` and `/storage` to Laravel, so no CORS setup is needed in development.

## Notes
- Dropdown choices (sizes, types, sleeves, colors) live in `config/shirt.php`. The form, the filters and the validation all read from it, so edit that one file to change them.
- Images are stored in `storage/app/public/shirts`.
- There is no login. Add Laravel Sanctum before exposing this publicly.
