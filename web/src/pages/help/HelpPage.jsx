import React, { useState } from "react";
import {
  ShieldCheck,
  FileCheck,
  Wallet,
  AlertCircle,
  BookOpen,
  GraduationCap,
  ChevronDown,
  HelpCircle,
} from "lucide-react";

const FAQ_ITEMS = [
  {
    id: "verifikasi",
    category: "Akun & Verifikasi",
    icon: GraduationCap,
    question: "Mengapa pendaftaran Mahasiswa wajib menggunakan email .ac.id atau .edu?",
    answer:
      "Email kampus resmi (.ac.id / .edu) memastikan bahwa talenta di Makarya benar-benar berasal dari institusi pendidikan terakreditasi. Mahasiswa juga dapat mengunggah foto KTM di halaman Profil untuk mendapatkan lencana Verifikasi KTM oleh Admin.",
  },
  {
    id: "escrow",
    category: "Keamanan Finansial",
    icon: ShieldCheck,
    question: "Bagaimana sistem Escrow melindungi honor mahasiswa dan dana UMKM?",
    answer:
      "Sebelum proyek berjalan, klien UMKM menyetorkan 100% pagu anggaran ke Rekening Bersama (Escrow) Makarya. Dana terkunci aman selama pengerjaan dan otomatis dicairkan ke saldo dompet mahasiswa setelah deliverable disetujui.",
  },
  {
    id: "proposal",
    category: "Pelamaran Proyek",
    icon: FileCheck,
    question: "Bagaimana cara agar proposal penawaran diterima klien UMKM?",
    answer:
      "Tulis cover letter yang spesifik menjawab kebutuhan proyek, sertakan tautan portofolio (Figma/GitHub/Website) yang relevan, serta ajukan estimasi durasi pengerjaan yang realistis.",
  },
  {
    id: "payout",
    category: "Pencairan Saldo",
    icon: Wallet,
    question: "Berapa lama proses pencairan saldo dompet ke rekening bank?",
    answer:
      "Pengajuan pencairan sebelum pukul 15.00 WIB diproses pada hari kerja yang sama (1-3 jam). Pastikan nama pemilik rekening bank sesuai dengan nama profil akun Makarya.",
  },
  {
    id: "revision",
    category: "Revisi & Sengketa",
    icon: AlertCircle,
    question: "Bagaimana jika terjadi ketidaksepakatan atau revisi di luar brief?",
    answer:
      "Revisi yang dilayani mengikuti ruang lingkup brief awal. Jika terjadi sengketa deliverable, kedua pihak dapat membuka tiket sengketa dari Workroom agar ditinjau oleh tim mediator Admin Makarya.",
  },
  {
    id: "team",
    category: "Kolaborasi Tim",
    icon: BookOpen,
    question: "Bagaimana cara kerja proyek beregu atau multi-slot?",
    answer:
      "Proyek bertipe Tim membuka beberapa peran spesifik (mis. UI/UX Designer dan Frontend Developer). Setiap anggota tim melamar slot yang sesuai dan menerima alokasi honor escrow masing-masing.",
  },
];

export function HelpPage() {
  const [openId, setOpenId] = useState("verifikasi");

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-700">
          <HelpCircle className="w-4 h-4" />
          <span>Pusat Bantuan Makarya</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Pertanyaan yang Sering Diajukan
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Panduan seputar verifikasi akun kampus, mekanisme Rekening Bersama
          (Escrow), pengajuan proposal, dan penyelesaian sengketa proyek.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden shadow-sm">
        {FAQ_ITEMS.map((item) => {
          const Icon = item.icon;
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-cyan-700 mb-0.5">
                      {item.category}
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      {item.question}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-4 pl-[60px] text-sm text-slate-600 leading-relaxed">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
