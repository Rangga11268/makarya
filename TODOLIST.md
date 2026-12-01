# ✅ TODOLIST MAKARYA — Master Engineering Checklist

**Penyusun:** Darell Rangga Putra | UBSI Kaliabang (Junior Backend Engineer)  
**Tech Lead / Mentor:** Antigravity (Senior Developer)  
**Arsitektur:** Python FastAPI + MySQL (3NF) | React.js (shadcn/ui style) | React Native  
**Repositori:** 1 Single Monorepo (`makarya`)

---

## 🗂️ STATUS FASE

- [x] **Fase 0.1:** Persiapan Lingkungan Lokal & Akun 3rd Party
  - [x] Python 3.12.6, Node v24.12.0, npm 11.5.1, Git, Android Studio & SDK
  - [x] 1 Repository Monorepo: `makarya` (Root `.gitignore` melindungi `.env`, `venv/`, `node_modules/`)
  - [x] Akun 3rd Party: Midtrans Sandbox, Cloudinary, Firebase Console
- [x] **Fase 0.2:** UI/UX Design System Specification (Minimalist Editorial / shadcn/ui style)
- [x] **Fase 1:** Backend Foundation & Database (PostgreSQL + SQLAlchemy + Alembic + Seeder 100% DONE)
- [x] **Fase 2:** Backend Core & Security Hardening (Auth, Projects, Proposals, Escrow, Submissions, Ratings, Disputes 100% DONE)
- [x] **Fase 3A:** Web App Development (React + Tailwind + Editorial Minimalist Glassmorphism Dock 100% DONE)
- [x] **Fase 3B:** Mobile App Development (React Native + Vector Bento Hub + Zero AI Slop 100% DONE)
- [ ] **Fase 4:** Testing & Audit Skripsi (UAT)
- [ ] **Fase 5:** Pengembangan Fitur Lanjutan (High-Impact Suite: QRIS, Realtime Chat, Ratings, WhatsApp Alerts, SPK Generator)

---

## 🟡 FASE 1 — BACKEND: FOUNDATION & DATABASE

_Mode: Anda (Junior Dev) menulis kodenya berdasarkan instruksi & arsitektur dari Senior Dev._

### 1.1 Project Initialization & Settings

- [x] Buat virtual environment: `python -m venv venv` dan aktivasi
- [x] Buat file `backend/requirements.txt` (FastAPI, SQLAlchemy, Alembic, PyMySQL, Pydantic, SlowAPI, etc.)
- [x] Install dependencies: `pip install -r requirements.txt`
- [x] Buat file `backend/.env` & `backend/.env.example`
- [x] Buat `backend/app/core/config.py` menggunakan `pydantic-settings` untuk membaca `.env` secara typesafe
- [x] Buat file entry point `backend/main.py` dan verifikasi `http://localhost:8000/docs` (Status: 200 OK)

### 1.2 Database & SQLAlchemy Engine

- [x] Buat database lokal di PostgreSQL: `CREATE DATABASE makarya_db WITH ENCODING = 'UTF8';`
- [x] Buat `backend/app/core/database.py` (Engine, SessionLocal, Base model, Connection Pool)
- [x] Setup Alembic untuk migrasi database: `alembic init alembic`
- [x] Hubungkan `alembic.ini` dan `alembic/env.py` ke SQLAlchemy Base Model & PostgreSQL URI
- [x] Verifikasi koneksi database (Status: Connected to PostgreSQL 18.6)

### 1.3 Database Models (SQLAlchemy ORM - 3NF)

- [x] `app/models/user.py` → Model `User` (UUID, username, email, password_hash, role, is_verified, is_active)
- [x] `app/models/profile.py` → Model `ProfileMhs` & `ProfileUmkm`
- [x] `app/models/master.py` → Model `MasterProdi` & `MasterSkill`
- [x] `app/models/skill.py` → Model `MhsSkill` (Junction Table)
- [x] `app/models/project.py` → Model `Project` (dengan check constraint budget <= 2jt)
- [x] `app/models/proposal.py` → Model `Proposal`
- [x] `app/models/submission.py` → Model `Submission` (dengan check constraint revisi <= 2)
- [x] `app/models/wallet.py` → Model `Wallet` (`saldo_aktif`, `saldo_escrow`) & `LedgerLog` (Immutable)
- [x] `app/models/rating.py` → Model `Rating` (skor 1-5, unique per user per project)
- [x] `app/models/dispute.py` → Model `Dispute`
- [x] `app/models/notification.py` → Model `Notification`
- [x] `app/models/ai_req.py` → Model `AiRequirement`
- [x] Jalankan migrasi pertama: `alembic revision --autogenerate -m "Initial 13 tables schema"`
- [x] Terapkan migrasi ke PostgreSQL: `alembic upgrade head` (15 tabel live)
- [x] Seed data master: `python -m app.seeds` (8 Prodi, 15 Skills terisi)

---

## 🟠 FASE 2 — BACKEND: SECURITY HARDENING & CORE APIS

_Penerapan prinsip /security-and-hardening, OWASP Top 10, dan Design Patterns._

### 2.1 Security Layer & Auth

- [x] `app/core/security.py` → Bcrypt hashing (rounds=12) & JWT Access/Refresh Token Generator
- [x] `app/core/limiter.py` → SlowAPI Rate Limiter (mencegah Brute Force & DoS)
- [x] `app/dependencies.py` → OAuth2 Bearer token parser, `get_current_user`, `require_role("UMKM", "MHS", "ADMIN")`
- [x] `app/schemas/auth.py` → Pydantic schema untuk Register UMKM, Register MHS (validasi regex `.ac.id`), Login, Token
- [x] `app/routers/auth.py` → Endpoint `/auth/register/umkm`, `/auth/register/mahasiswa`, `/auth/login`, `/auth/refresh`, `/auth/me` (Teruji di Swagger 201/200 OK)

### 2.2 Project Management & Resource Ownership

- [x] `app/schemas/project.py` → Form buat & edit proyek (validasi budget max 2jt, deadline di masa depan)
- [x] `app/routers/projects.py`:
  - [x] `POST /projects` (Khusus UMKM terverifikasi)
  - [x] `GET /projects` (Browse & filter: kategori, budget range, keyword, pagination)
  - [x] `GET /projects/my-projects` (Daftar proyek milik UMKM login)
  - [x] `GET /projects/{id}` (Detail proyek + profil UMKM)
  - [x] `PATCH /projects/{id}` (Security: Validasi bahwa yang mengedit adalah pemilik proyek / BOLA check)
  - [x] `DELETE /projects/{id}` (Hanya bisa dihapus jika belum ada proposal berjalan)

### 2.3 Proposal & Selection Module (Escrow Trigger)

- [x] `app/schemas/proposal.py` → Pydantic schema proposal (harga_tawar, cover_letter, estimasi_hari, MhsSummary)
- [x] `app/routers/proposals.py` → Mahasiswa submit proposal (validasi budget max & status project OPEN/BIDDING)
- [x] `app/routers/proposals.py` → UMKM accept proposal:
  - Validasi saldo dompet UMKM cukup
  - Hold saldo ke escrow (`saldo_aktif` -> `saldo_escrow`) dengan Pessimistic Lock (`with_for_update`)
  - Auto-reject pelamar lain & ubah status project -> `IN_PROGRESS`
  - Catat log transaksi di `LedgerLog` (Immutable audit trail)
- [x] `app/routers/proposals.py` → UMKM reject proposal & Mahasiswa view my proposals (Teruji di Swagger 200/201 OK))

### 2.4 Escrow Engine & Financial Security

- [x] `app/services/escrow_service.py` / `app/routers/proposals.py` & `app/routers/submissions.py`:
  - [x] **Pessimistic Locking (`with_for_update`)** saat lock baris wallet agar bebas race condition
  - [x] `hold_escrow()`: Pindahkan `saldo_aktif` UMKM ke `saldo_escrow` saat terima proposal
  - [x] `release_escrow()`: Pindahkan `saldo_escrow` UMKM ke `saldo_aktif` Mahasiswa saat approve
  - [x] Catat setiap perpindahan ke tabel `ledger_logs` (Append-only / Immutable audit trail)

### 2.5 Submission, Review, Revision Counter & Escrow Release

- [x] `app/schemas/submission.py` → Schema kirim berkas hasil kerja, catatan, dan form minta revisi
- [x] `app/routers/submissions.py`:
  - [x] `POST /submissions` (Mahasiswa upload link hasil kerja / status `SUBMITTED`)
  - [x] `GET /submissions/project/{project_id}` (Melihat hasil kerja proyek)
  - [x] `PATCH /submissions/{id}/approve` (UMKM menyetujui hasil kerja ➔ Release Escrow ke Mahasiswa + Project status `DONE`)
  - [x] `PATCH /submissions/{id}/request-revision` (UMKM minta revisi dengan pembatasan ketat Max 2x / anti-eksploitasi mahasiswa) (Teruji 100% OK)

### 2.6 Midtrans Integration & Idempotency Webhook

- [x] `app/services/midtrans.py` → Setup Snap API client (Sandbox) & Signature Verification SHA512
- [x] `app/routers/wallet.py`:
  - [x] `GET /wallet/me` (Cek saldo aktif & saldo escrow pengguna login)
  - [x] `POST /wallet/topup` (Inisiasi pembayaran Snap Token Midtrans)
  - [x] `POST /wallet/webhook/midtrans` (Menerima callback status settlement/capture dari Midtrans)
  - [x] **Idempotency Check:** Cek apakah `order_id` sudah pernah tercatat di `ledger_logs` sebelum menambah saldo
  - [x] `POST /wallet/withdraw` (Pencairan saldo mahasiswa ke rekening bank lokal)

### 2.7 Ratings, Reviews & Reputation System

- [x] `app/schemas/rating.py` → Schema rating skor 1-5 bintang & ulasan
- [x] `app/routers/ratings.py`:
  - [x] `POST /ratings` (Memberi rating pada proyek status DONE & update `rating_avg` serta `total_proyek_selesai` profil mahasiswa)
  - [x] `GET /ratings/user/{user_id}` (Melihat ulasan pengguna)
  - [x] `GET /ratings/project/{project_id}` (Melihat ulasan proyek) (Teruji 100% OK)

### 2.8 Disputes & Admin Mediation

- [x] `app/schemas/dispute.py` → Schema form pelaporan sengketa & validasi split persentase total 100%
- [x] `app/routers/disputes.py`:
  - [x] `POST /disputes` (Pihak terlibat mengajukan tiket sengketa pada proyek)
  - [x] `GET /disputes` (Admin melihat daftar seluruh sengketa)
  - [x] `PATCH /disputes/{id}/resolve` (Admin memutuskan sengketa, refund ke UMKM & cairkan porsi Mahasiswa via Pessimistic Lock + LedgerLog) (Teruji 100% OK)

---

## 🟢 FASE 3A — WEB APP (MAHASISWA & ADMIN) - 100% SELESAI

- [x] Inisialisasi Vite + React 18 + Tailwind CSS + Lucide Icons di `web/`
- [x] Tipografi Editorial & Bebas Emotikon: Google Font _Instrument Serif_ (Display Headlines) dipadukan dengan _Plus Jakarta Sans_ (Body/UI)
- [x] Palet Warna Resmi (Sesuai Referensi Dribbble): Soft Warm Linen/Pale Sage (`#F6F8F0`), Deep Forest Charcoal (`#111612`), Pure Surface (`#FFFFFF`), Electric Lime Accent (`#D4F63D`)
- [x] Komponen Modular Reusable (`src/components/ui/` & `src/components/features/`):
  - [x] `Button.jsx` (Pill variants: primary dark, lime accent, secondary, outline, ghost)
  - [x] `Badge.jsx` (Status pill badges)
  - [x] `StarRating.jsx` (SVG Vector pure stars, bebas emotikon)
  - [x] `SectionHeader.jsx` (Editorial Serif section header)
  - [x] `EmptyState.jsx` (Clean vector illustrated empty state)
  - [x] `CategoryCard.jsx` (Katalog keahlian dengan vector icons)
  - [x] `HowItWorksStep.jsx` (Kartu panduan alur 3 langkah)
  - [x] `TalentCard.jsx` (Showcase profil mahasiswa terverifikasi)
  - [x] `ProjectCard.jsx` (Kartu proyek micro-freelance dengan chip metadata)
- [x] Halaman Frontend Lengkap:
  - [x] `LoginPage.jsx` & `RegisterPage.jsx` (Validasi email `.ac.id` + program studi)
  - [x] `DashboardPage.jsx` (Editorial Hero + Kategori Terpopuler + Alur Kerja + Proyek Terbaru + Talenta Mahasiswa)
  - [x] `BrowseProjectsPage.jsx` (Pencarian, Filter Kategori, Range Slider Budget, dan Grid Responsif)
  - [x] `ProjectDetailPage.jsx` (Detail spesifikasi proyek + Modal Lamar/Kirim Proposal)
  - [x] `ProposalBoardPage.jsx` (Manajemen Proposal: PENDING, ACCEPTED, REJECTED + Modal Unggah Deliverable)
  - [x] `PortfolioPage.jsx` (Showcase ulasan & rating bintang 1-5 terverifikasi)
  - [x] `WalletPage.jsx` (Saldo aktif, saldo escrow, modal withdraw ke rekening bank, tabel riwayat audit ledger)
  - [x] `AdminDashboardPage.jsx` & `AdminDisputePage.jsx` (Mediasi sengketa & eksekusi split escrow)
- [x] Kompilasi Produksi Vite Berhasil 100% (`npm run build` sukses tanpa error)

---

## 🔵 FASE 3B — MOBILE APP (UMKM CLIENT) - 100% SELESAI

_Tech: React Native + React Navigation + Zustand + Axios + Dribbble Satoshi Theme (Lime `#EBFF57` & Dark Squircle Layout)._

- [x] Struktur Folder & Arsitektur React Native di `mobile/` (`src/screens/`, `src/components/`, `src/navigation/`, `src/theme/`, `src/api/`, `src/store/`)
- [x] Palet Warna Sesuai Dribbble Reference: Dark Canvas (`#121316`), Neon Lime Accent (`#EBFF57`), Cyan Accent (`#7BFCEC`), Cream Card (`#F1F0E6`), Squircle Cards (`borderRadius: 24-28`)
- [x] Standar Anti-AI Slop: Bebas emotikon mentah, 100% vector SVG icons (Lucide React Native)
- [x] Komponen UI & Fitur Reusable:
  - [x] `Button.jsx` (Pill variants: Neon Lime, Dark, Outline, Danger)
  - [x] `Badge.jsx` (Status pill badges)
  - [x] `Input.jsx` (Dark squircle text input dengan icon prefix)
  - [x] `Toast.jsx` (Modern floating pill notification terinspirasi Tunggal Jaya / native style)
  - [x] `TalentBentoCard.jsx` (Bento layout talent card dengan rating bintang & chip keahlian)
  - [x] `ProjectStatusBar.jsx` (4-step visual timeline: Bidding ➔ Pengerjaan ➔ Review ➔ Selesai)
  - [x] `PricingSuggester.jsx` (Smart fair-price estimator untuk UMKM)
  - [x] `ProjectCard.jsx` & `ProposalCard.jsx`
- [x] Screens Mobile Lengkap:
  - [x] `LoginScreen.jsx` & `RegisterScreen.jsx` (Autentikasi Klien UMKM)
  - [x] `HomeScreen.jsx` (Greeting, ringkasan saldo escrow, quick action posting proyek, showcase talenta Bento)
  - [x] `PostProjectScreen.jsx` (Form terbitkan proyek + Smart Pricing Suggester + validasi budget <= 2jt)
  - [x] `ProjectListScreen.jsx` & `ProjectDetailScreen.jsx` (Kelola pelamar, review proposal, terima & kunci escrow, setujui hasil deliverable)
  - [x] `TrackerScreen.jsx` (Live visual progress tracker seluruh proyek berjalan)
  - [x] `WalletScreen.jsx` (Saldo aktif, saldo escrow terproteksi, modal top-up dengan pilihan nominal instan, audit log)
  - [x] `ProfileScreen.jsx` (Profil bisnis UMKM, verifikasi escrow, dan logout aman)
- [x] Navigasi:
  - [x] `AuthStack.jsx` (Sebelum login)
  - [x] `MainTabs.jsx` (Floating Pill Bottom Navigation: Beranda, Proyek, Tracker, Dompet, Profil)
  - [x] `AppNavigator.jsx` (Root Navigator dengan Zustand auth state)

---

## 🟣 FASE 4 — TESTING & AUDIT SKRIPSI (UAT)

- [ ] Test 16 Skenario Pengujian UAT (W-01 s/d W-06, M-01 s/d M-05, B-01 s/d B-05)
- [ ] Security Verification:
  - [ ] Test bypass budget limit (> 2jt) -> Blocked
  - [ ] Test race condition saldo wallet -> Blocked by pessimistic lock
  - [ ] Test webhook duplicate -> Handled by Idempotency key
  - [ ] Test SQL Injection & XSS payload -> Sanitized by SQLAlchemy & Pydantic
- [ ] Build Demo APK & Deploy Backend ke Cloud (Railway/VPS)
- [ ] Finalisasi penulisan skripsi BAB 1 s/d BAB 5

---

## 🔮 FASE 5 — PENGEMBANGAN FITUR LANJUTAN (HIGH-IMPACT SUITE)

_Fitur pengembangan bernilai tinggi untuk Mahasiswa & Klien UMKM. Backend melibatkan pengerjaan langsung oleh Anda (Junior Dev) dengan instruksi dan arsitektur dari Senior Dev._

### 5.1 💳 Payment Gateway QRIS & Otomasi Payout (Escrow)

- **📱 Frontend (Mobile & Web)**:
  - [x] Modal Interaktif Pembayaran QRIS Dinamis & Virtual Account di layar Dompet (`PaymentGatewayModal.jsx`, `WalletTransactionModal.jsx`).
  - [x] Form Penarikan Dana Fleksibel (Bank BCA/Mandiri/BRI atau E-Wallet DANA/GoPay/OVO/ShopeePay).
  - [x] Invoice / Bukti Resi Digital instan berstatus sukses (`InvoiceReceiptModal.jsx`).
- **⚙️ Backend (Tugas Anda dengan Panduan Senior Dev)**:
  - [ ] Verifikasi live key `.env` backend untuk `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` saat test run server.
  - [x] Endpoint `POST /wallet/withdraw` dengan input nama bank/e-wallet, nomor rekening, dan nama pemilik (`app/routers/wallet.py`).
  - [x] Webhook URL handler `POST /wallet/webhook/midtrans` untuk auto-settlement (`app/routers/wallet.py`).

### 5.2 💬 In-App Realtime Collaboration Chat & Unified Workroom (100% SELESAI)

- **📱 Frontend (Mobile & Web)**:
  - [x] Layar Chat Room Proyek Mobile (`ChatScreen.jsx`) dengan bubble pesan modern, timestamp, dan avatar.
  - [x] Redesign Web: **Unified 2-Pane Workroom** (`ProposalBoardPage.jsx` & `WorkroomChatPanel.jsx`) ala Linear & Upwork Workroom dengan chat real-time terintegrasi langsung di canvas panggung kerja tanpa modal popup mengambang.
  - [x] Tab terpadu di Ruang Kerja: _[ 💬 Obrolan Realtime ]_, _[ 📦 Berkas Deliverable & Revisi ]_, _[ 👥 Pelamar Masuk ]_, dan _[ 📋 Rincian Kontrak ]_.
  - [x] Tombol pintas lampiran: _[ 🔗 Kirim Link Figma / Drive ]_, timestamp aman, dan indikator status live WebSocket.
  - [x] **Perbaikan & Optimalisasi Mobile Workspace**:
    - [x] Memperbaiki freeze/stuck 100% bundle Metro dengan menghapus deklarasi ganda sintaks (`myExistingProposal`, `isAcceptedProposal`, `canApply`) di `ProjectDetailScreen.jsx`.
    - [x] Memperbaiki data passing kosong di Workspace UMKM (`/projects/my` vs `/projects/my-projects`).
    - [x] Memperbaiki HTTP method `PATCH` untuk terima proposal, tolak proposal, dan setujui hasil kerja di `mobile/src/api/index.js`.
    - [x] Menambahkan auto-reload `useFocusEffect` pada `TrackerScreen.jsx` dan `ProjectDetailScreen.jsx`.

    - [x] **Audit & Standardisasi Tipografi / fontWeight Seluruh Mobile App**: Memperbaiki bug font override pada Button.jsx dan modifier styles (di mana bodyRegular menimpa bodyBold), menghapus fontFamily ilegal pada elemen View, dan standardisasi bobot (700 untuk Bold, 500 untuk Medium).
    - [x] **Sistem Ikon Vektor Premium & Duotone Luxury**: Merancang ikon tab bar kustom (Home, Explore, Workspace, Wallet, Profile) dengan kedalaman visual duotone dan indikator aktif, serta merombak ikon kategori keahlian dengan gradasi multi-stop dan palet warna squircle mewah.
    - [x] **Resolusi Data Kosong di Workspace Darell & Sinkronisasi Status Proyek**:
      - Mengatasi root cause data hilang: `isMahasiswa` pada `TrackerScreen.jsx` keliru mengevaluasi `false` saat inisialisasi sesi awal sehingga memanggil endpoint UMKM (`/projects/my-projects`, HTTP 403 Forbidden) yang menimpa `items` menjadi array kosong `[]`.
      - Menambahkan pengamanan default role MHS, parsing tanggungan respon multi-format (`raw`, `raw.data`, `raw.items`), dan sinkronisasi dependensi `[isMahasiswa, user?.id, user?.role]` pada `useFocusEffect`.
      - Memperbaiki kategorisasi tab & kartu: memisahkan proposal berstatus `ACCEPTED` yang masih aktif (`project_status: IN_PROGRESS`) dengan yang sudah selesai (`project_status: DONE`/`COMPLETED`), sehingga tab All (4 proyek), Active (1 proyek), dan Completed (3 proyek) terdistribusi tepat tanpa ada proyek hilang atau salah status.
      - Memperbaiki ekstraksi kategori `project_kategori` pada kartu pelamar mahasiswa agar ikon vektor presisi sesuai bidang keahlian.
      - Menangani silent 401 dan masalah "Not authenticated" yang membuat saldo dompet dan proyek bernilai 0: mengimplementasikan silent re-login & request retry otomatis di `axiosInstance.js` dan `authStore.js` sehingga saat token terhapus atau kedaluwarsa, sesi Darell langsung diperbarui otomatis tanpa mengganggu tampilan.
      - **Penerapan Penuh `/antislop-ui` pada Curved Hero Header (`HomeScreen.jsx`)**:
        - Menyingkirkan gambar latar belakang AI slop yang penuh stiker kartun bertumpuk, pil mengambang dengan emoji, dan teks berlapis yang saling menabrak.
        - Menerapkan kanvas solid Dark Navy (`#0B132B`) yang bersih, tenang, dan berfokus fungsional.
        - Memasang logo resmi Makarya (`logo-icon.webp`) dalam baris tipografi yang rapi dan proporsional bersama tagline brand yang lugas.
        - Menghadirkan aksen geometri arsitektural (garis pandu 1px dan node sirkuit dengan opasitas redup 8-12%) sebagai tekstur latar yang berkelas tanpa mengganggu keterbacaan teks.
        - Mengembalikan Uvicorn pada host `0.0.0.0:8000` agar koneksi Wi-Fi perangkat mobile lokal tidak terputus.
      - Memperpanjang masa aktif token JWT lokal (`ACCESS_TOKEN_EXPIRE_MINUTES=10080` / 7 hari) di `.env` backend agar sesi otentikasi di HP tidak kedaluwarsa diam-diam setiap 30 menit.

- **⚙️ Backend**:
  - [x] Model SQLAlchemy `ChatMessage` di `app/models/chat.py` & migrasi database Alembic.
  - [x] WebSocket endpoint `@router.websocket("/ws/project/{project_id}")` di `app/routers/chat.py`.
  - [x] REST endpoint `GET /chat/project/{project_id}/messages` & `POST` sender di `app/routers/chat.py`.
  - [x] Alias endpoint `@router.get("/my")` dan `@router.get("/my-projects")` di `app/routers/projects.py`.

### 5.3 🌟 Sistem Rating Bintang & Galeri Portofolio Publik

- **📱 Frontend (Mobile & Web)**:
  - [ ] Modal Review Bintang 1–5 saat proyek selesai (Web `RatingModal.jsx` sudah selesai; Mobile belum ada modal kirim rating).
  - [x] Tab Portofolio Publik & Testimoni Klien di Profil Mahasiswa (`PortfolioPage.jsx`, `PortfolioScreen.jsx`, `TalentDetailPage.jsx`).
  - [ ] Lencana _Verified Escrow Review_ pada setiap ulasan (perlu verifikasi tampilan di UI).
- **⚙️ Backend (Tugas Anda dengan Panduan Senior Dev)**:
  - [x] Tabel `ratings` (`app/models/rating.py`: project_id, reviewer_id, reviewee_id, skor, ulasan).
  - [x] Endpoint `POST /ratings` di `app/routers/ratings.py` (validasi status proyek `DONE`).

### 5.4 🔔 Notifikasi Real-time & WhatsApp Alerts

- **📱 Frontend (Mobile & Web)**:
  - [ ] Integrasi Expo Push Notification listener di `mobile/App.jsx`.
  - [x] In-app toast notification & modal notifikasi saat ada aktivitas proyek baru (`Toast.jsx`, `NotificationModal.jsx`).
- **⚙️ Backend (Tugas Anda dengan Panduan Senior Dev)**:
  - [x] Endpoint notifikasi in-app (`GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/{id}/read`).
  - [ ] Integrasi Push Notification (`firebase-admin`) & webhook WhatsApp Gateway (Fonnte/Twilio) untuk notifikasi instan.

### 5.5 📄 Generator Surat Perjanjian Kerja (SPK) & Kontrak PDF (100% SELESAI)

- **📱 Frontend (Mobile & Web)**:
  - [x] Tombol _[ 📄 Unduh Surat Kontrak Kerja (SPK) ]_ di layar Detail Proyek & Workspace (`WorkroomBriefTab.jsx`, `InvoiceReceiptModal.jsx`).
- **⚙️ Backend (Tugas Anda dengan Panduan Senior Dev)**:
  - [x] Install library `reportlab` di backend (`requirements.txt`).
  - [x] Endpoint `GET /projects/{id}/contract-pdf` untuk generate surat perjanjian resmi (`app/services/contract_service.py` & `app/routers/projects.py`).
