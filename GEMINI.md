# LicenseHub Admin Panel — Project Memory & Guidelines

Dokumen ini menyimpan ringkasan arsitektur codebase **admin-panel (LicenseHub)** beserta seluruh aturan, preferensi desain, dan keputusan teknis dari riwayat pengembangan sebelumnya (Codex/ChatGPT & `.remember`).

---

## 1. Tech Stack & Build

- **Framework**: React 19 + React Compiler (`babel-plugin-react-compiler`), TypeScript 6, Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`, `@import "tailwindcss"` di `src/index.css`)
- **Routing**: TanStack Router (`src/router.tsx`, `src/routes.ts`)
- **Data Fetching & State**: TanStack Query v5 (`src/state/query-client.ts`) + Axios (`adapter: "fetch"`)
- **Tables & Forms**: TanStack Table v8 + TanStack Form + Zod v4
- **UI Primitives**: shadcn/ui (Radix UI & Base UI), Lucide React, Recharts, Sonner
- **Scripts** (`package.json`):
  - `npm run dev` — Vite dev server
  - `npm run build` — `tsc -b && vite build` (output `dist/`)
  - `npm run build-staging` — build mode staging (catatan: di `README.md` tertulis `build:staging`, tetapi script aktual di `package.json` adalah `build-staging`)
  - `npm run lint` — ESLint
- **API Base URL**: Semua `.env.development`, `.env.staging`, dan `.env.production` saat ini mengarah ke `VITE_API_BASE_URL=https://license.dhcsupplement.co.id/API` (fallback `/API` di `src/state/api-config.ts`).

---

## 2. Arsitektur & Struktur Folder

- **Routes (`src/routes.ts`, `src/router.tsx`)**:
  - `/login` — `LoginPage.tsx` (publik)
  - `/_admin` (`AdminLayout.tsx`) — Protected route via `beforeLoad` -> `checkAdminSession()`; jika tidak ada sesi, redirect ke `/login` dengan `redirect` & `reason`.
    - `/` -> redirect ke `/dashboard`
    - `/dashboard` — `DashboardPage.tsx`
    - `/lisensi` — `LicensesPage.tsx` (filter & pagination di URL search params)
    - `/pelanggan` — `CustomersPage.tsx` (filter & pagination disimpan di `localStorage`)
    - `/pelanggan/$id` — `CustomerDetailPage.tsx`
    - `/produk` — `ProductsPage.tsx`
    - `/profil` — `ProfilePage.tsx`
    - `/admin` — `AdminsPage.tsx` (khusus `owner`)
- **API & State (`src/state/`)**:
  - `api-client.ts`: Factory Axios (`adapter: "fetch"`, `timeout: 12_000`, `cache: "no-store"`, `redirect: "error"`).
  - `auth-session.ts`: Manajemen sesi admin berbasis React Query cache (`["auth", "session"]`) + `sessionStorage` untuk `refresh_token`.
    - Login (`POST /login.php?action=login`) mengirim **`FormData` (`multipart/form-data`)** via `useMutation`.
    - Refresh (`POST /login.php?action=refresh`) mengirim **JSON** (`{ refresh_token }`).
    - Logout (`POST /login.php?action=logout`) mengirim header `Authorization: Bearer <token>`.
    - Single-flight refresh: request serentak berbagi satu proses refresh di React Query.
  - `admin-api.ts`: Axios instance + interceptor untuk `/admin/<endpoint>.php?action=<action>`.
    - Otomatis menyisipkan `Authorization: Bearer <accessToken>`.
    - Pada `401`, mencoba refresh token sekali lalu retry request dengan body/config yang sama; jika tetap gagal/ditolak, sesi & cache admin dibersihkan dan listener redirect ke `/login` (`reason=expired`).
  - Modul API:
    - `dashboard-api.ts` — `admin/dashboard.php?action=summary`, `admin/license.php?action=issue_license`
    - `customer-api.ts` — `admin/customer.php?action=list_customer`, `detail_customer`
    - `license-api.ts` — `admin/license.php?action=list_license`, `update_license`, `renew_license`, `set_status`
    - `product-api.ts` — `admin/product.php?action=list_product`, `list_plan`, `detail_plan`, `save_product`, `save_plan`, `delete_plan`
    - `settings-api.ts` — `admin/settings.php?action=profile`, `change_password`, `list_admin`, `save_admin`, `delete_admin`
- **Komponen (`src/components/`)**:
  - `ui/` — Komponen shadcn/ui (`button`, `combobox`, `dialog`, `dropdown-menu`, `pagination`, `sheet`, `sidebar`, `skeleton`, `sonner`, `tooltip`, `bouncing-dots`).
  - `admin/` — Komponen domain (`Table.tsx`, `Filter.tsx`, `SearchInput.tsx`, `Drawer.tsx`, `AdminFormDialog.tsx`, `CatalogEditor.tsx`, `LicenseActionDialogs.tsx`, `DashboardLicenseDialogs.tsx`, `AdminAccountDialogs.tsx`, `ChangePasswordDialog.tsx`, `RevenueChart.tsx`, `PlanDonutChart.tsx`, `PlanDistribution.tsx`, `ExpiringLicenses.tsx`, `ActivityList.tsx`, `Sparkline.tsx`, `Badge.tsx`, dll.).

---

## 3. Aturan & Preferensi Wajib (User Preferences)

### Styling & UI
1. **1 File = 1 Component**: Setiap komponen React aplikasi (di `src/pages/`, `src/components/`, `src/components/admin/`, dan `src/layouts/`) **WAJIB** berada pada file terpisah (1 file = 1 komponen) agar mudah dibaca dan dirawat. Jangan mendefinisikan beberapa komponen React di dalam satu file (kecuali compound primitive bawaan shadcn di `src/components/ui/`).
2. **Tailwind CSS v4 Standar**: Gunakan utility Tailwind langsung dengan palet bawaan Tailwind (`slate`, `blue`, dll.). **Jangan** menulis custom CSS untuk class yang hanya dipakai sekali, **jangan** gunakan syntax variabel kustom lama seperti `text-(--secondary)` / `border-(--border)`, dan **jangan** lagi mengikuti panduan warna dari dokumentasi desain lama (`desain.html`).
2. **Sistem Spacing Genap (4-Point / Kelipatan 2 Tailwind)**: Semua nilai spacing untuk `gap`, `padding` (`p`, `px`, `py`, `pt`, `pr`, `pb`, `pl`), `margin` (`m`, `mx`, `my`, `mt`, `mr`, `mb`, `ml`), dan `space-x`/`space-y` **WAJIB** menggunakan angka genap Tailwind yang habis dibagi 2 (`0`, `2`, `4`, `6`, `8`, `10`, `12`, `16`, dst. — kelipatan 8px pada sistem 4-point). **Dilarang** menggunakan nilai ganjil atau desimal seperti `0.5`, `1`, `1.5`, `2.5`, `3`, `3.5`, `5`, `7`, `9`, `11`, atau nilai arbitrer ganjil (`[5px]`, `[7px]`). Untuk elemen kecil seperti badge/pill, gunakan tinggi tetap (`h-6`) dengan `px-2` daripada `py-0.5`/`py-1`.
3. **Ikon**: Gunakan komponen dari `lucide-react` secara **langsung** (jangan membuat wrapper seperti `Icon.tsx`). Tombol ikon tidak memakai border (tetap pertahankan focus ring keyboard).
4. **Font**: Menggunakan font **Geist** (dan **Geist Mono** untuk kode/angka).
5. **Loading State**:
   - Semua loading konten/halaman/drawer/pilihan memakai **Skeleton** (`src/components/ui/skeleton.tsx`).
   - Semua tombol submit saat pending memakai **Bouncing Dots** (`src/components/ui/bouncing-dots.tsx`), bukan skeleton.
6. **Notifikasi / Alert**: Semua feedback sukses, error API, dan error validasi form memakai **Sonner** toast (`toast.success` / `toast.error`), termasuk saat dialog/drawer terbuka.

### Komponen Interaktif (Form, Filter, Tabel)
6. **Form & Dialog**:
   - Semua form tambah, edit, dan konfirmasi memakai **shadcn Dialog** + **TanStack Form** + **Zod**.
   - **Label Field Form**: **Jangan** menulis `(opsional)` pada field opsional; tandai hanya field yang **wajib diisi** dengan tanda **`*`** merah (`<span className="text-red-600" aria-hidden="true">*</span>`).
   - Panel detail/informasi read-only tetap memakai **Drawer**.
   - Pada dialog **Edit Paket**, tombol **Hapus Paket** diletakkan di ujung kiri footer, sementara **Batal** dan **Simpan** di ujung kanan.
7. **Select -> Combobox**: Semua dropdown pilihan memakai **shadcn/Base UI Combobox** (`src/components/ui/combobox.tsx`) yang mendukung pencarian dan navigasi keyboard (Escape menutup popup combobox terlebih dahulu tanpa menutup drawer/dialog).
8. **SearchInput**: Gunakan `src/components/admin/SearchInput.tsx` yang sudah memiliki **debounce 250 ms built-in** (`onSearch`), jangan duplikasi logika debounce di halaman.
9. **Custom Filter (`FilterTrigger` & `FilterContent`)**:
   - Dirancang agar `FilterTrigger` dan `FilterContent` bisa ditempatkan di parent berbeda (berbagi state lewat props).
   - Saat terbuka: grid **6 kolom per baris** di desktop, **tanpa tombol "Terapkan"** (perubahan langsung diterapkan).
   - Saat tertutup: hanya tampilkan filter yang aktif dalam bentuk **pill** dengan tombol **×** di kanan untuk menghapus filter tersebut.
10. **Tabel & Paginasi**:
    - Semua tabel memakai **TanStack Table v8** (`src/components/admin/Table.tsx`) dengan **shadcn Pagination** (tetap terlihat walau hanya 1 halaman atau kosong).
    - **Pelanggan (`CustomersPage`)**: State filter (`q`, `status`, `page`, `pageSize`) disimpan dalam satu state di **`localStorage`** (tidak memakai URL query params). Opsi `pageSize` di-hardcode: **`10, 20, 50, 100, Semua`** (default `10`; opsi `Semua` memuat semua halaman secara bertahap dari API karena batas `per_page` backend adalah `5–100`).
    - **Lisensi (`LicensesPage`)**: Filter & pagination di URL search params; pilihan **Per halaman** ada di dalam panel Filter; **Referensi toko** dihapus dari filter, tabel, detail, dan CSV (tetapi **Kode toko** tetap ada di form penerbitan lisensi).

### Aturan Domain & Halaman Spesifik
11. **TIDAK ADA Pengkondisian Per Device**:
    - Seluruh fitur, halaman (Aktivasi/Perangkat), kolom, field form, validasi, dan payload API terkait **device** (`device_limit`, `device_used`, reset/blokir perangkat) **sudah dihapus** dan tidak digunakan lagi. Hanya kuota akun (`user_limit`) yang berlaku.
12. **Tampilan Kuota / Akun**: Komponen `Quota` sudah dihapus; tampilkan sederhana dengan format `aktif / total` (contoh: `1 / 3`).
13. **Dashboard (`DashboardPage`)**:
    - Combobox periode (3/6/12 bulan) langsung di header (tidak di dalam komponen Filter).
    - Semua grafik memakai **Recharts**; grafik pendapatan menampilkan **sumbu Y** dengan format Rupiah ringkas (`Rp 500 rb`, `Rp 1 jt`).
    - **Distribusi Paket** mengelompokkan berdasarkan **jenis paket** (bukan durasi), rata-rata di bawah donut, legenda di bawah kartu.
    - **Aktivitas Terbaru** berupa **list biasa** dengan ikon per aktivitas (bukan timeline).
14. **Produk & Paket (`ProductsPage`)**:
    - Setiap produk ditampilkan dalam **kartu terpisah** (header: ikon kasir, nama, deskripsi, status, tombol **Ubah Produk** di kanan).
    - Isi kartu memiliki tombol **Tambah Paket**, toggle expand/collapse, dan switch tampilan **Kartu** (4 kartu per view, scroll horizontal) atau **Tabel**.
15. **Pelanggan Detail (`CustomerDetailPage`)**:
    - Memakai satu request `detail_customer`. Informasi pelanggan digabung dengan header. **Akun dalam Toko** (tanpa card) dan **Riwayat Aktivitas** (dengan card) tampil sebaris 2:1 di desktop; **Riwayat Tagihan** (tanpa card) di bawah selebar halaman.
16. **Profil & Admin (`ProfilePage`, `AdminsPage`, Sidebar)**:
    - **Profil** (`/profil`) dan **Admin** (`/admin`, khusus owner) adalah halaman terpisah.
    - Menu akun di footer sidebar hanya berisi: **Profil**, **Ganti Password** (langsung membuka dialog dari halaman aktif), dan **Keluar**.
    - Form **Edit Admin** tidak memiliki field password; ganti password dipisahkan ke aksi tersendiri di menu tiga titik tiap baris. Form **Tambah Admin** tetap mewajibkan password awal.
    - Setelah berhasil `change_password` akun sendiri, semua sesi dicabut dan FE wajib menghapus sesi lokal serta mengarahkan ke `/login`.
