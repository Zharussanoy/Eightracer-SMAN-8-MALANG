# Audit kesiapan merge B4 — 6 Desember 2026

## Status

Tujuh konflik sudah diselesaikan pada branch B4 dengan memakai login, profil, navbar, dan shell bersama dari main. Main tidak diganti dengan versi B4. Catatan awal di bawah merekam alasan perlunya adapter; implementasi akhirnya dijelaskan pada bagian hasil integrasi.

- B4 lokal diperbarui secara fast-forward dari `360021b` ke `7487bfd` (origin/b4 saat audit). Perubahan lokal dipertahankan.
- Main yang diperiksa: `c0e85b1`.
- Simulasi `git merge-tree --write-tree origin/b4 origin/main` menemukan tujuh konflik. Simulasi ulang di worktree mengonfirmasi hasilnya; merge simulasi dibatalkan, worktree dibersihkan. Main tidak diubah.
- Pada tahap integrasi yang kemudian diizinkan pengguna, file bersama memakai versi main; perubahan tambahan dibatasi pada adapter sesi, tautan B4, dan kompatibilitas build.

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

Keputusan pengguna: login dan navbar resmi adalah milik main. B4 meneruskan token aktif yang sama melalui `b4Fetch` dan proxy server, tanpa login kedua. Otentikasi dan grant tetap diverifikasi melalui BE. Role demo tidak memberikan akses B4.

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

Hasil integrasi diuji ulang sebagaimana bagian berikut. Pengujian ini tidak menggantikan uji penerimaan menggunakan akun BE sekolah yang berwenang.

Jangan ikutkan `.env`, pengaturan origin pribadi, halaman konsep, dokumen pribadi, hasil audit mentah, atau direktori simulasi. Tidak ada data BE siswa/alumni, izin publikasi, migrasi, seed atau impor yang diubah pada audit ini. Tidak melakukan merge ke main. Push hanya ditujukan ke branch B4 setelah pemeriksaan selesai.


## Hasil integrasi main dan B4

- Basis main: `c0e85b1`; basis B4 remote: `7487bfd`. Perbaikan umpan balik sebelumnya diamankan pada `f8332c4` sebelum merge.
- Tujuh file konflik menggunakan versi main sebagai dasar. `app/profile/page.tsx` tetap versi main. Navbar tunggal main dipertahankan, ditambah tautan Alumni dan Beasiswa untuk desktop/ponsel. `ConditionalNavbar` dibungkus Suspense agar detail dinamis B4 dapat diprerender.
- `lib/shared-token.ts` menampung penyimpanan token yang sebelumnya berada di klien API main. Ekspor publik `getToken`/`setToken` dari `lib/api.ts` tetap tersedia bagi modul lain.
- `lib/b4-fetch.ts` hanya menerima path same-origin `/api/b4/*` dan pemeriksaan akun `/api/auth/me`; token aktif main diteruskan lewat Authorization untuk JSON, file, dan formulir. URL luar ditolak.
- Proxy B4 menerima Bearer dari login main. Bearer eksplisit mengalahkan cookie lama; header rusak tidak jatuh kembali ke cookie akun lain. Cookie lama tetap didukung untuk kompatibilitas kontrak sebelumnya dan ditutup melalui DELETE same-origin `/api/auth/session` saat logout main. DELETE ini tidak memanggil logout BE kedua.
- `useB4Session` memeriksa identitas, role, dan grant BE; role demo atau profil lokal tersimpan tidak memberikan izin staff. Hasil terlambat diabaikan setelah keluar/pergantian akun. Perbedaan identitas/role antara API main dan B4 menghasilkan pesan kesalahan.
- Respons `/me` berbungkus milik main dan proyeksi sekolah yang sudah ada dinormalisasi. Grant dan verifikasi yang hilang tidak dianggap true.
- Login tetap menggunakan input username dari main. Hanya jika BE secara eksplisit mengembalikan 422 bahwa email/NISN wajib, identifier yang cocok dikirim sesuai kontrak tersebut. Password salah, 401, 403, 429, dan gangguan jaringan tidak diulang dengan akun lain.
- Fallback login otomatis memakai akun bawaan di `lib/api.ts` dihapus. Penolakan akses tidak lagi memicu perpindahan akun diam-diam.
- Alamat API klien main mendukung alias konfigurasi B4; proxy B4 mendukung variabel main. `.env.local.example` memperlihatkan satu API lokal yang sama. Konfigurasi nyata dan kredensial tidak ikut commit.
- Konfigurasi gambar main dipertahankan. Loader CSS Turbopack yang tidak terpasang tidak digunakan; pemrosesan Tailwind melalui PostCSS yang sudah terpasang. Folder build sementara dikecualikan dari lint.

### Bukti pengujian gabungan

- 199 tes otomatis lulus, termasuk kontrak B4, Bearer tanpa cookie, prioritas akun saat cookie lama masih ada, header rusak, logout lokal, pergantian akun, 401/403, dan tidak adanya auto-login akun bawaan.
- Build produksi dan pemeriksaan TypeScript lulus. CLI memberi pemberitahuan keamanan untuk Next.js 16.4.3; tidak melakukan upgrade dependensi framework dalam merge ini.
- Lint komponen B4 dan kode adapter yang diubah: tanpa error. Lint seluruh repo masih memiliki 25 error pada kode yang identik dengan main (modul lain). Error pada enam berkas tes B4 dibersihkan; tidak menonaktifkan aturan lint untuk menyembunyikan error main.
- Browser memakai akun/server sintetis terpisah: login main → daftar alumni menampilkan baris dari BE tiruan → analitik membaca respons → rekomendasi menampilkan empty state dari respons 200. Navbar main tetap satu. Logout menutup akses; login siswa dapat membuka katalog siswa dan tidak bisa melihat baris admin terdahulu.
- Tidak menjalankan generate AI, impor, publikasi, migration, seed, atau operasi perubahan data siswa/alumni pada BE sekolah. Koneksi read-only ke data sekolah asli belum menjadi bagian bukti pengujian merge ini.
