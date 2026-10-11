<p align="center">
  <img src="docs/assets/makarya-brand-showcase.jpg" alt="Makarya Official Brand Showcase" width="100%" style="border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);" />
</p>

# 🚀 Makarya — Platform Micro-Freelancing Mahasiswa × UMKM

> Platform digital yang menghubungkan mahasiswa aktif dengan UMKM lokal
> untuk kolaborasi proyek digital skala mikro secara aman dan terstruktur dengan proteksi Escrow 100%.

**Penyusun:** Darell Rangga Putra  
**Program Studi:** Sistem Informasi S1 — UBSI Kaliabang, Bekasi Utara  
**Semester:** 5  
**Target:** Skripsi / MVP  

---

## 📁 Struktur Dokumen

```
makarya/
├── README.md                    ← Dokumen ini
├── docs/
│   ├── PRD.md                   ← Product Requirements Document
│   ├── ARSITEKTUR.md            ← Arsitektur Sistem & Tech Stack
│   ├── ERD.md                   ← Entity Relationship Diagram
│   ├── USE_CASE.md              ← Use Case Diagram & Deskripsi
│   ├── ALUR_PROSES.md           ← Sequence Diagram alur utama
│   └── UAT_PLAN.md              ← User Acceptance Testing Plan
├── backend/
│   └── BACKEND_SPEC.md          ← Spesifikasi Backend FastAPI + MySQL
├── web/
│   └── WEB_SPEC.md              ← Spesifikasi Web App React.js
└── mobile/
    └── MOBILE_SPEC.md           ← Spesifikasi Mobile App React Native
```

---

## 🎯 Ringkasan Proyek

| Aspek | Detail |
|-------|--------|
| **Platform** | Web App (React.js) + Mobile App (React Native) |
| **Backend** | Python FastAPI + MySQL |
| **Payment** | Midtrans (VA, QRIS, Escrow logic) |
| **Notifikasi** | Firebase Cloud Messaging |
| **AI (opsional)** | HuggingFace Transformers — microservice terpisah |
| **Target pengguna** | Mahasiswa aktif + Pemilik UMKM lokal Jabodetabek |
| **Batas transaksi** | Maks Rp 2.000.000 per proyek |
| **Batas revisi** | Maks 2x per proyek |

---

## 🔒 Arsitektur Escrow & State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT : UMKM buat proyek
    DRAFT --> PENDING_PAYMENT : Mahasiswa submit proposal & disetujui
    PENDING_PAYMENT --> IN_ESCROW : Midtrans Webhook (HMAC-SHA512 Verified)
    
    state IN_ESCROW {
        [*] --> WORK_IN_PROGRESS
        WORK_IN_PROGRESS --> SUBMITTED : Mahasiswa upload hasil
        SUBMITTED --> REVISION : Permintaan revisi (Maks 2x)
        REVISION --> SUBMITTED
        SUBMITTED --> APPROVED : UMKM menyetujui
    }

    IN_ESCROW --> DISPUTED : Mediasi / Sengketa aktif
    DISPUTED --> REFUNDED : Admin membatalkan
    DISPUTED --> RELEASED : Admin arbitrase

    APPROVED --> RELEASED : Settlement (Pessimistic Lock SELECT FOR UPDATE)
    RELEASED --> [*] : Dana masuk ke dompet mahasiswa
    REFUNDED --> [*] : Dana dikembalikan ke UMKM
```

### ⚖️ Engineering Trade-Offs (ADR Lite)
* **Zero Financial Leakage (Pessimistic vs Optimistic Locking):** Menggunakan `SELECT FOR UPDATE` tingkat baris basis data saat eksekusi pelepasan dana escrow. Mencegah kondisi balapan (*race condition*) apabila webhook Midtrans mengirimkan sinyal berulang (*retry callback*) dalam interval milidetik.
* **Webhook Idempotency:** Memverifikasi tanda tangan `HMAC-SHA512` dan mencatat `idempotency_key` pada setiap payload transaksi. Pemanggilan ulang dengan ID yang sama akan mengembalikan status transaksi yang sudah tercatat tanpa memproses pemindahan saldo kembali.
* **Async Task Isolation:** Alur notifikasi push (Firebase FCM) dan generate faktur PDF dipisahkan ke worker latar belakang asinkron agar tidak memblokir event loop utama FastAPI (<25ms p95 latency).

---

## 🔗 Quick Links

- [Product Requirements Document](docs/PRD.md)
- [UI/UX Style Guide & Visual Reference](docs/UI_STYLE_GUIDE.md)
- [Arsitektur Sistem](docs/ARSITEKTUR.md)
- [ERD Database](docs/ERD.md)
- [Use Case Diagram](docs/USE_CASE.md)
- [Alur Proses (Sequence)](docs/ALUR_PROSES.md)
- [UAT Plan](docs/UAT_PLAN.md)
- [Master TODOLIST](TODOLIST.md)
- [Backend Spec](backend/BACKEND_SPEC.md)
- [Web App Spec](web/WEB_SPEC.md)
- [Mobile App Spec](mobile/MOBILE_SPEC.md)

---

## 📅 Roadmap Skripsi

| Fase | Bulan | Target |
|------|-------|--------|
| Fase 1 | 1–2 | Setup, Auth, ERD → DB Migration, Figma UI |
| Fase 2 | 3–4 | Core features: Proyek, Proposal, Submission, FCM |
| Fase 3 | 5 | Escrow + Midtrans integration, Admin Dashboard |
| Fase 4 | 6 | UAT, Bug fixing, Dokumentasi, BAB 4 & 5 |
