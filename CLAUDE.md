# PPEB-CUSTOMER — Web Customer Try Out TKA SD

Aplikasi untuk orang tua dan siswa: akun, profil, jadwal try out, ruang try out (CBT), dan rapor.
Satu dari tiga repo; sumber kebenaran proyek ada di repo backend:

- `../PPEB-BACKEND/CLAUDE.md`: keputusan final, stack, dan aturan frontend
- `../PPEB-BACKEND/docs/BRD-PRD.md`: kebutuhan (WC-xx, RB-xx) dan struktur menu (PRD 8.1)
- `../PPEB-BACKEND/routes/api.php` dan controller `app/Http/Controllers/Customer/`: kontrak API

Baca bagian yang relevan sebelum membuat fitur. Jangan menambah fitur di luar dokumen tanpa bertanya.

## Aturan

### 1. Wajib responsif di mobile (paling penting)

Setiap halaman dan komponen harus nyaman dipakai di ponsel, bukan hanya di desktop seperti mockup Figma.

- Tulis mobile-first: kelas dasar untuk layar kecil, lalu `sm:` / `md:` / `lg:` untuk layar lebih besar.
- Cek di lebar 360px: tidak ada scroll horizontal, teks tidak terpotong, tidak ada elemen yang bertumpuk.
- Grid dan baris bersebelahan turun jadi satu kolom di mobile (mis. `grid gap-6 md:grid-cols-2`).
- Target sentuh minimal ±40px (tombol, tautan menu, checkbox beserta labelnya).
- Tabel lebar: ubah jadi kartu di mobile, atau bungkus dengan `overflow-x-auto`.
- Dialog dan dropdown muat di layar kecil (mis. `w-[calc(100%-2rem)] max-w-md`).
- Navigasi header di mobile memakai tombol menu (sudah ada di `Header.tsx`).
- Pengecualian (NF-07): Ruang Try Out ditujukan untuk laptop/desktop. Di ponsel tetap tidak boleh rusak; tampilkan
  pesan agar memakai laptop/komputer.

### 2. Konvensi kode

- **Bahasa:** semua teks antarmuka dalam Bahasa Indonesia. Rujuk ID kebutuhan (WC-xx, RB-xx, PRD x.x) di
  komentar dan pesan commit.
- **Warna dan font:** hanya token di `tailwind.config.ts` (`primary`, `success`, `danger`, `warning`, `canvas`,
  `border`, `text`, `muted`). Jangan menulis kode hex di komponen.
- **Komponen UI:** pakai `src/components/ui/` (Button, Input, Select, Checkbox, Badge, ConfirmDialog). Gayanya
  mengikuti PPEB-ADMIN; tambahkan komponen di sana jika dipakai lebih dari satu halaman.
- **Lebar halaman:** `Container` untuk halaman biasa, `AuthCard` untuk halaman auth.
- **API:** hanya lewat instance `api` di `src/lib/api.ts` (alamat dari `VITE_API_URL`, jangan di-hardcode).
  Pemanggilan dibungkus hook TanStack Query di `src/hooks/`. Pesan error pakai `getErrorMessage` /
  `getFieldErrors` dari `src/lib/apiError.ts`. Tipe respons di `src/types/`.
- **Validasi form:** cek di browser dengan aturan yang sama dengan FormRequest backend, lalu tetap tampilkan error
  422 dari backend per isian.
- **Waktu:** backend mengirim UTC; tampilkan lewat `src/lib/datetime.ts` (default WIB). Jangan menulis "WIB"/"WITA" langsung;
  pakai `TIME_ZONE_LABEL`.
- **Konfirmasi aksi:** aksi yang mengakhiri sesi atau tidak bisa dibatalkan memakai `ConfirmDialog`.

### 3. Routing dan auth

- Rute di `src/router.tsx`. Halaman tamu (masuk, daftar, lupa password) di dalam `GuestOnly`; halaman orang tua
  di dalam `RequireAuth`. Guard hanya untuk UX; hak akses data ditegakkan backend.
- Status login dari `useAuth()` (token + `GET /me`). Jangan membaca `localStorage` langsung.
- Pindah halaman setelah login, daftar, atau keluar dilakukan di dalam hook (`useLogin`, `useRegister`,
  `useLogout`), bukan di komponen, karena guard bisa membongkar komponen sebelum callback-nya jalan.
- Tujuan setelah login selalu lewat `safeRedirectPath` (cegah open redirect).

### 4. Cakupan MVP

- Semua try out gratis: jangan membangun halaman atau alur pembayaran (WC-11).
- Satu akun orang tua = satu anak. Tidak ada onboarding; data anak diisi di Profil.
- Email wajib diverifikasi lewat link sebelum bisa login (WC-02, keputusan 15 Desember 2026): `/daftar` → `/cek-email` → link email `/verifikasi-email` → `/masuk`. Registrasi tidak mengembalikan token.
- Kunci jawaban tidak pernah ada di frontend selama ujian; penilaian hanya di backend.

## Perintah

```bash
npm run dev     # http://localhost:5173 (port tetap, terdaftar di CORS backend)
npm run build   # tsc -b && vite build
npm run lint    # oxlint
```

Salin `.env.example` ke `.env.local`; `VITE_API_URL` harus diakhiri `/api/v1`.
Sebelum menyatakan pekerjaan selesai, `npm run build` dan `npm run lint` harus bersih.
