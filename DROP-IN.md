# Calendar + Settings update

Copy the folders into your existing project (merge, and overwrite when asked):

- `backend/`  -> your Laravel project root
- `frontend/src/` -> your React `frontend/src/` (overwrites `App.jsx` and `api.js`)

Then, in the Laravel folder:

    php artisan migrate

That's it. Three tabs appear: Collection, Calendar, Settings.

What was overwritten: `routes/api.php`, `src/App.jsx`, `src/api.js`.
Your old App.jsx content now lives in `src/pages/Collection.jsx` (nothing removed).
