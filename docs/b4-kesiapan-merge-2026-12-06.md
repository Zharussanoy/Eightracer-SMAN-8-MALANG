# Audit kesiapan merge B4 — 6 Desember 2026

## Status

Belum siap dinyatakan bebas konflik dengan main. Jangan menggunakan pilihan otomatis seluruhnya "ours" atau "theirs" untuk file bersama.

- B4 lokal diperbarui secara fast-forward dari `360021b` ke `7487bfd` (origin/b4 saat audit). Perubahan lokal dipertahankan.
- Main yang diperiksa: `c0e85b1`.
- Simulasi `git merge-tree --write-tree origin/b4 origin/main` menemukan tujuh konflik. Simulasi ulang di worktree mengonfirmasi hasilnya; merge simulasi dibatalkan, worktree dibersihkan. Main tidak diubah.
- Login/profil/navbar/footer tidak diganti sebagai bagian perbaikan UI B4 ini.

## Konflik yang harus diselesaikan bersama pemilik kode bersama

| File | Hal yang harus dipertahankan / disepakati |
| --- | --- |
| `app/globals.css` | Font dan token bersama; efek global main jangan menimpa pengaturan pengurangan gerak B4. |
| `app/layout.tsx` | Gunakan shell/navigasi bersama main. Hindari dua navbar; cek Suspense dan font yang masih dirujuk B4. |
| `app/login/page.tsx` | Pertahankan tampilan serta alur login bersama; sepakati sumber sesi sebelum memindahkan autentikasi. |
| `app/profile/page.tsx` | Pertahankan profil bersama dan pemeriksaan kesiapan sesi; jangan kembali ke profil contoh untuk akun asli. |
| `components/shared/Navbar.tsx` | Navigasi bersama main, tautan B4 yang sesuai role dan status login sebenarnya. |
| `context/UserContext.tsx` | Main memakai `lib/api` dan token browser, sedangkan B4 memakai `lib/eightracer-api` dan cookie server HttpOnly. Kontraknya tidak bisa dipertukarkan hanya dengan menyelesaikan marker konflik. |
| `next.config.ts` | Gabungkan konfigurasi yang diperlukan main. Origin pengembangan pribadi bukan konfigurasi tim. |

Risiko integrasi utama: login main yang berhasil belum otomatis membuat cookie yang dibaca proxy `/api/b4/*`. Menghapus UserContext B4 tanpa menyesuaikan proxy akan menyebabkan 401 atau UI menunggu sesi. Sebaliknya, mengganti UserContext main dengan B4 dapat memutus fungsi `signIn`, `signOut`, `authUser`, dan `authReady` yang dipakai fitur lain.

Rekomendasi: pemilik autentikasi menentukan satu mekanisme sesi resmi. B4 kemudian memakai adapter terhadap sesi tersebut; otorisasi akhir tetap diverifikasi BE. Jangan memakai role demo sebagai izin akses, dan jangan menyalin token ke log atau dokumen.

## Perbaikan B4 pada audit ini

- Daftar alumni memiliki batas tunggu 30 detik, error yang dapat dicoba ulang, dan dialog penjelasan. Respons lama setelah timeout/navigasi diabaikan. Gangguan layanan dibedakan dari data kosong.
- Pesan proxy alumni yang keliru menyebut rekomendasi dikoreksi.
- Katalog menampilkan popup keberhasilan setelah arsip/aktivasi berhasil; kegagalan tetap berada pada dialog konfirmasi. Klik ganda tetap dicegah.
- Error field editor beasiswa dihubungkan ke input dengan `aria-invalid` dan `aria-describedby`, termasuk kriteria, sehingga fokus error dan pembaca layar mendapatkan penjelasan.
- Efek tombol dan dialog dibatasi ke `.b4-page`, menggunakan gerakan kecil dan mendukung `prefers-reduced-motion`. Tidak menambah permintaan jaringan atau mengulang operasi simpan.
- Import tidak terpakai dibersihkan. Dua tes yang tertinggal dari pembaruan rekan disesuaikan: resolusi modul `.tsx` dan query Jejak Alumni dengan `include_filters=1`.

## Verifikasi dan batasnya

179 tes lulus, termasuk autentikasi/proxy terhadap server tiruan, kontrak B4, respons terlambat, klik ganda dan popup sukses/gagal. TypeScript dan lint komponen B4 lulus. Build produksi berhasil setelah pengulangan; build pertama sempat berhenti pada pemberitahuan keamanan Next.js 16.4.3. Versi dependensi belum diubah dan pemberitahuan ini perlu ditindaklanjuti terpisah bersama pemilik repo.

Browser dengan akun sintetis: login menuju daftar alumni, respons 404 server tiruan tampil sebagai kegagalan (bukan empty state), dialog penjelasan terbuka dengan judul dan petunjuk, Escape menutup dialog dan mengembalikan fokus ke tombol pemicu. Tidak menguji penyimpanan pada BE sekolah. Tes menggunakan data sintetis/server tiruan; bukan bukti endpoint BE sekolah sudah lulus.

Sebelum PR dapat dinyatakan siap, ulangi simulasi merge setelah menyepakati sesi, jalankan build dan tes pada hasil gabungan, lalu uji login serta perpindahan fitur B1–B4 dengan akun uji yang berwenang.

Jangan ikutkan `.env`, pengaturan origin pribadi, halaman konsep, dokumen pribadi, hasil audit mentah, atau direktori simulasi. Tidak ada data BE siswa/alumni, izin publikasi, migrasi, seed atau impor yang diubah pada audit ini. Tidak melakukan push atau merge ke main.
