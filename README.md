# Wavetek Company Profile

Repositori monorepo terpisah (*decoupled*) untuk **Wavetek Company Profile**, terdiri dari:
- **`backend/`** — REST API menggunakan **Laravel** (API saja).
- **`frontend/`** — Single Page Application (SPA) menggunakan **React + Vite + JavaScript**.
- **`docs/`** — Kontrak API (`api-contract.md`), koleksi Postman (`postman/`), dan dokumen referensi admin.

---

## Prasyarat

- **PHP** >= 8.3 & **Composer**
- **MySQL / MariaDB** (database `wavetek`)
- **Node.js** >= 20 & **npm**

---

## 1. Menjalankan Backend (`backend/`)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Sesuaikan konfigurasi database di `backend/.env` (`DB_DATABASE=wavetek`, `DB_USERNAME`, `DB_PASSWORD`), lalu jalankan migrasi dan server lokal:

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve --port=8000
```

Backend API akan berjalan di `http://localhost:8000` (endpoint `/api/public/*` dan `/api/admin/*`).

---

## 2. Menjalankan Frontend (`frontend/`)

Buka terminal baru:

```bash
cd frontend
npm install
cp .env.example .env
```

Pastikan `frontend/.env` mengarah ke URL API Laravel:

```env
VITE_API_URL=http://localhost:8000/api
```

Jalankan server development Vite:

```bash
npm run dev
```

Frontend akan berjalan di `http://localhost:5173` (CORS sudah diizinkan di `backend/config/cors.php`).

---

## Struktur Direktori

```text
wavetek-company-profile/
├── .gitignore
├── README.md                  # Cara menjalankan backend & frontend
├── docs/
│   ├── api-contract.md        # Endpoint, request, response
│   └── postman/               # Koleksi Postman
├── backend/                   # Laravel (REST API saja)
└── frontend/                  # React + Vite + JavaScript (SPA)
```
