# API Contract — Wavetek Company Profile

Base URL (lokal): `http://localhost:8000/api`

Semua request dan response menggunakan header:
```http
Accept: application/json
Content-Type: application/json
```

Untuk endpoint `/api/admin/*` (selain `/api/admin/login`), sertakan token autentikasi:
```http
Authorization: Bearer <token>
```

---

## 1. Endpoint Publik (`/api/public/*`)

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/api/public/health` | Cek status API publik |
| `GET` | `/api/public/services` | Daftar layanan perusahaan |
| `GET` | `/api/public/projects` | Daftar proyek / portofolio |
| `GET` | `/api/public/clients` | Daftar klien / mitra |
| `GET` | `/api/public/team` | Daftar anggota tim |
| `GET` | `/api/public/posts` | Daftar berita & artikel |
| `GET` | `/api/public/settings` | Pengaturan umum profil perusahaan |
| `POST` | `/api/public/contact` | Kirim pesan dari formulir kontak |

### Contoh `POST /api/public/contact`

**Request Body:**
```json
{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "subject": "Konsultasi Proyek",
  "message": "Halo, kami tertarik berdiskusi mengenai layanan Wavetek."
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Pesan berhasil diterima.",
  "data": {
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "subject": "Konsultasi Proyek",
    "message": "Halo, kami tertarik berdiskusi mengenai layanan Wavetek."
  }
}
```

---

## 2. Endpoint Admin (`/api/admin/*`)

| Method | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `POST` | `/api/admin/login` | Login admin dan mendapatkan token |
| `POST` | `/api/admin/logout` | Logout sesi admin |
| `GET` | `/api/admin/me` | Profil admin yang sedang login |
| `GET` | `/api/admin/dashboard` | Ringkasan metrik dashboard |
| `CRUD` | `/api/admin/services` | Kelola data layanan |
| `CRUD` | `/api/admin/projects` | Kelola data proyek |
| `CRUD` | `/api/admin/clients` | Kelola data klien |
| `CRUD` | `/api/admin/team` | Kelola data tim |
| `CRUD` | `/api/admin/posts` | Kelola berita/artikel |
| `GET/PATCH/DELETE` | `/api/admin/messages` | Kelola pesan masuk dari form kontak |
| `GET/PUT` | `/api/admin/settings` | Kelola pengaturan umum situs |
| `CRUD` | `/api/admin/users` | Kelola akun admin/pengguna |
