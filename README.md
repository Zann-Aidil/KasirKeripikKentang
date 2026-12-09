# Kasir Keripik Kentang

Aplikasi kasir berbasis web untuk mencatat penjualan harian keripik kentang dengan perhitungan diskon grosir otomatis berdasarkan pola kode varian, penghitungan kembalian tunai maupun QRIS, cetak struk modal, dan pengelolaan stok produk.

## Pola Kode Varian dan Diskon Grosir

Setiap produk di katalog memakai kode SKU berpola `KRP-<RASA>-<GRAM>` yang diterjemahkan oleh modul `src/utils/polaKodeKeripik.ts`:
1. `BAL` (Balado Pedas), `ORI` (Original Gurih), `KEJ` (Keju Panggang), `RPL` (Rumput Laut).
2. Ukuran `100` gram mendapat diskon grosir 8% mulai pembelian 10 bungkus.
3. Ukuran `250` gram mendapat diskon grosir 10% mulai pembelian 5 bungkus.
4. Ukuran `500` gram mendapat diskon grosir 12% mulai pembelian 3 bungkus.

## Fitur Utama

Aplikasi menyediakan meja kasir dua kolom untuk memilih varian berdasarkan pencarian teks atau filter rasa, mengatur jumlah di keranjang dengan pengurangan stok otomatis, memilih metode bayar Tunai atau QRIS beserta validasi uang kurang, serta mencetak struk transaksi melalui jendela dialog yang dapat ditutup dengan tombol `Escape`. Tersedia pula tab Kelola Stok & Harga untuk menambah, mengubah, dan menghapus varian keripik.

## Menjalankan Proyek

Pastikan Node.js versi 20 ke atas sudah terpasang.

```bash
npm install
npm run dev
```

Untuk membangun berkas produksi:

```bash
npm run build
```

## Pengujian Unit

Jalankan pengujian modul penerjemah kode SKU, penghitungan diskon grosir, validasi pembayaran, dan validasi input produk tanpa dependensi tambahan:

```bash
npm test
```

Atau jalankan langsung lewat Node:

```bash
node --test tests/polaKodeKeripik.test.mjs
```

## Lisensi

Proyek ini menggunakan [MIT License](LICENSE).
