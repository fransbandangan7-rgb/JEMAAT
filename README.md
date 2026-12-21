# Data Jemaat

Website data jemaat gereja: login pengurus, tambah/ubah/hapus data, ulang tahun per pekan (Senin-Minggu), ringkasan, unduh CSV, dan riwayat perubahan.

## Teknologi
HTML, CSS, JavaScript, Supabase (database + login), GitHub, Vercel.

## Struktur
- `index.html` : struktur halaman
- `style.css` : tampilan
- `script.js` : logika dan koneksi Supabase

## Cara pakai
1. Buat proyek Supabase, lalu jalankan SQL tabel `jemaat` dan `log_perubahan` (aktifkan RLS).
2. Buat akun pengurus di Authentication > Users (Auto Confirm User).
3. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di bagian atas `script.js` (pakai kunci publishable/anon, bukan secret).
4. Buka `index.html`, atau publikasikan lewat Vercel.

Catatan: jika kunci belum diisi, web berjalan dalam mode pratinjau dengan data contoh.
