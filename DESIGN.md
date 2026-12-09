# Arah Desain Antarmuka: Kasir Keripik Kentang

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## Pembacaan Produk (Design Read)
Reading this as: meja kasir penjualan harian untuk usaha makanan ringan keripik kentang, dalam bahasa visual buku kasir hangat yang tegas, dial ENERGY 2 / RHYTHM 2 / MOTION 1. Petugas kasir perlu memilih varian rasa dan ukuran kemasan dengan cepat, melihat aturan diskon grosir secara langsung, menghitung kembalian tunai tanpa salah, serta memperbarui stok saat barang masuk.

## Palet Warna dan Kontras WCAG AA
- Latar halaman gading hangat (`#FBF8F3`) dan permukaan kartu putih (`#FFFFFF`) menjaga keterbacaan katalog berjam-jam tanpa silau berlebihan.
- Tinta utama cokelat espresso (`#1F1A14`) dipakai pada judul dan angka harga, sedangkan teks sekunder (`#595146`) dipakai untuk keterangan kemasan.
- Warna inti cokelat panggang (`#5C3414`) menjadi identitas bilah kepala aplikasi, penanda harga, dan tombol tambah produk.
- Warna aksen merah cabai balado (`#A82B13`) dipakai terbatas pada tombol aksi bayar utama, garis batas kepala halaman, tab aktif, dan cincin fokus papan ketik.
- Garis batas komponen dan input memakai cokelat tanah (`#7D7265`) agar batas kolom tetap jelas bagi pengguna dengan sensitivitas kontras rendah.

Hasil pemeriksaan rasio kontras (`contrast-check.py`):
- `#1F1A14` di atas `#FBF8F3`: 16.30:1 (PASS AA normal & besar)
- `#1F1A14` di atas `#FFFFFF`: 17.27:1 (PASS AA normal & besar)
- `#595146` di atas `#FBF8F3`: 7.37:1 (PASS AA normal & besar)
- `#595146` di atas `#FFFFFF`: 7.81:1 (PASS AA normal & besar)
- `#FFFFFF` di atas `#5C3414`: 10.73:1 (PASS AA normal & besar)
- `#FFFFFF` di atas `#A82B13`: 6.95:1 (PASS AA normal & besar)
- `#A82B13` di atas `#FFFFFF`: 6.95:1 (PASS AA normal & besar)
- `#7D7265` di atas `#FFFFFF`: 4.70:1 (PASS non-teks >= 3.0:1 dan teks normal >= 4.5:1)
- Label status stok (`#14532D` di `#DCFCE7` = 8.30:1, `#78350F` di `#FEF3C7` = 8.15:1, `#7F1D1D` di `#FEE2E2` = 8.20:1) selalu berpasangan dengan teks status eksplisit.

## Alasan Keputusan Tipografi, Tata Letak, dan Gerak
- Tipografi memakai `Segoe UI` / system sans-serif untuk nama produk dan tombol agar terbaca cepat di layar kasir, dipadukan `ui-monospace` pada kode SKU (`KRP-BAL-250`) dan nominal rupiah agar deretan angka sejajar.
- Komposisi mengikuti `RHYTHM 2`: tab kasir memakai tata letak dua kolom asimetris `7:5` antara grid katalog produk dan panel keranjang bayar, sedangkan tab kelola stok memakai rasio `5:7` antara formulir input dan tabel stok tersimpan.
- Gerak mengikuti `MOTION 1`: hanya perubahan warna hover/fokus tanpa animasi berulang, serta menghormati `prefers-reduced-motion: reduce`.
- Modal cetak struk dapat ditutup memakai tombol Tutup atau tombol `Escape`, dan seluruh tombol memiliki tinggi minimal 44 px agar nyaman dipakai di layar sentuh maupun papan ketik.
