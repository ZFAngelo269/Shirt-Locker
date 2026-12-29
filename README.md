# Shirt Locker

A personal football shirt collection manager built with Laravel (API) and React (Vite).

## Features

* **Collection:** add, edit and delete shirts with photos, search and filter them, sort them, and mark favorites
* **Shirt details:** team, brand, season, size, type, sleeve length, color, competition, tournament and audience
* **Calendar:** plan which shirt to wear each day, with a warning when a shirt repeats too soon
* **Randomizer:** pick a random shirt, with the option to exclude some
* **Analytics:** charts of your collection, wear counts, last worn dates and data export
* **Settings:** set the repeat-warning period and manage custom colors

## Tech stack

Laravel 13, PHP 8.3+, React, Vite, Recharts, SQLite or MySQL

## Requirements

* PHP 8.3 or newer
* Composer
* Node.js 20.19+ or 22.12+
* SQLite (default) or MySQL

## Installation

```bash
git clone https://github.com/ZFAngelo269/Shirt-Locker.git
cd Shirt-Locker
composer install
npm install
cp .env.example .env
php artisan key:generate
```

On Windows Command Prompt, use `copy` instead of `cp`.

### Database

SQLite works with no extra settings. To use MySQL, create a database (for example `footy`) and set this in `.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=footy
DB_USERNAME=root
DB_PASSWORD=
```

Then run:

```bash
php artisan migrate
php artisan db:seed --class=ColorSeeder
php artisan storage:link
```

## Running the app

For development, use two terminals:

```bash
php artisan serve
```

```bash
npm run dev
```

Open http://localhost:5173/app/

To run it without the Vite server:

```bash
npm run build
php artisan serve
```

Open http://127.0.0.1:8000

## Configuration

Default dropdown choices (sizes, types, sleeves, competitions and audiences) are in `config/shirt.php`. Colors are stored in the database and managed in Settings.

Uploaded images are stored in `storage/app/public/shirts` and are not tracked by Git, so back them up along with your database.

## Note

AI was used for error handling, short guides, and making this README file.

