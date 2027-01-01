# Portofolio I Gede Andhika Pratama

React + Vite + Tailwind CSS + Motion + GSAP (ScrollTrigger, SplitText) + Lenis.

## Menjalankan di komputer

Butuh Node.js 22.12 atau lebih baru.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # hasil di folder dist/
npm run preview   # melihat hasil build
```

## Variabel lingkungan

Salin `.env.example` menjadi `.env`, lalu isi:

| Nama | Fungsi |
| --- | --- |
| `VITE_WEB3FORMS_KEY` | Agar formulir kontak terkirim ke email. Buat gratis di https://web3forms.com. Tanpa key, formulir membuka aplikasi email (mailto). |
| `GROQ_API_KEY` | Mengaktifkan asisten AI. Buat gratis di https://console.groq.com/keys. Rahasia, hanya dibaca server. |
| `VITE_SITE_URL` | Alamat situs, misalnya `https://nama.vercel.app`. Dipakai untuk canonical, gambar Open Graph, dan sitemap. |

## Deploy ke Vercel

1. Unggah folder ini ke repository GitHub.
2. Di Vercel pilih **Add New > Project**, lalu pilih repository tersebut. Framework Vite terdeteksi otomatis.
3. Isi variabel di atas pada **Environment Variables**, lalu **Deploy**.
4. Jika `VITE_SITE_URL` baru diketahui setelah deploy pertama, isi lalu **Redeploy**.

## Asisten AI

`api/chat.js` adalah Vercel Function yang meneruskan pertanyaan ke Groq. Pengetahuannya diambil dari `src/data/`
lewat `server/knowledge.js`. Setelah menambah atau mengubah `GROQ_API_KEY` di Vercel, lakukan **Redeploy**.
Paket gratis Groq dibatasi per menit dan per hari; jika habis, pengunjung melihat pesan dan tombol WhatsApp.
Jika muncul "gagal menjawab", cek **Logs** di Vercel. Nama model bisa berubah; ganti lewat `GROQ_MODEL`.

## Mengganti foto dan data

| Yang diganti | Caranya |
| --- | --- |
| Foto profil | Timpa `assets-src/profile.png` (PNG transparan) |
| Pose kedua di section Tentang | Taruh `public/images/profile-2.png` (PNG transparan, rasio sama dengan foto utama) |
| Foto kegiatan untuk "Di balik setiap karya" | Taruh di `public/images/galeri/` (PNG/JPG/WebP) |
| CV | Taruh `public/cv.pdf`, tombol "Unduh CV" muncul otomatis |
| Gambar project | `assets-src/projects/<id>/nama-file.png` |
| Sertifikat | `assets-src/certificates/<id>.png`, lalu tambah di `src/data/certificates.js` |
| Data diri | `src/data/profile.js` |
| Project, link GitHub/demo | `src/data/projects.js` (tombol muncul hanya jika link diisi) |
| Pengalaman, keahlian | `src/data/experiences.js`, `src/data/skills.js` |
| Teks antarmuka ID/EN | `src/data/i18n.js` |

Setelah mengubah gambar jalankan `npm run assets` (otomatis juga saat `dev` dan `build`).
Gambar Open Graph dan ikon sentuh dibuat sekali; hapus `public/og.png` untuk membuatnya ulang.

## Fitur

Filter, pencarian, dan urutan project; modal project dengan URL sendiri (`#project/camrent`);
lightbox sertifikat; hero potret kode dengan lensa X-ray; section sticky yang digerakkan scroll (layar ≥1024×640); command palette (Ctrl/Cmd + K); bahasa ID/EN; mode gelap (bawaan) dan terang; menghormati `prefers-reduced-motion`.
