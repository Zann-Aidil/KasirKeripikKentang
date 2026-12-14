import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hitungItemKeranjang,
  hitungPembayaran,
  terjemahkanKodeKeripik,
  validasiInputProduk,
} from '../src/utils/polaKodeKeripik.ts';

test('menerjemahkan kode KRP-BAL-250 menjadi Balado Pedas dan aturan diskon 10%', () => {
  const hasil = terjemahkanKodeKeripik('krp-bal-250');
  assert.equal(hasil.kodeVarian, 'KRP-BAL-250');
  assert.equal(hasil.namaRasa, 'Balado Pedas');
  assert.equal(hasil.ukuranGram, 250);
  assert.equal(hasil.minimalGrosir, 5);
  assert.equal(hasil.persenDiskon, 10);
});

test('menolak kode varian keripik yang tidak mengikuti pola standar', () => {
  assert.throws(() => terjemahkanKodeKeripik('KRP-XYZ-250'), /Format kode varian/);
  assert.throws(() => terjemahkanKodeKeripik('KRP-BAL-750'), /Format kode varian/);
});

test('menghitung diskon grosir 10% untuk kemasan 250g saat membeli minimal 5 bungkus', () => {
  const produk = {
    id: 'krp-2',
    kodeVarian: 'KRP-BAL-250',
    nama: 'Keripik Kentang Balado Pedas',
    rasa: 'Balado Pedas',
    ukuranGram: 250,
    hargaSatuan: 27000,
    stok: 24,
  };
  const rincian = hitungItemKeranjang({ produk, jumlah: 5 });
  assert.equal(rincian.dapatDiskonGrosir, true);
  assert.equal(rincian.subtotalKotor, 135000);
  assert.equal(rincian.potonganGrosir, 13500);
  assert.equal(rincian.subtotalBersih, 121500);
});

test('tidak memberi diskon grosir jika jumlah beli di bawah batas minimal kemasan', () => {
  const produk = {
    id: 'krp-4',
    kodeVarian: 'KRP-ORI-500',
    nama: 'Keripik Kentang Original Gurih',
    rasa: 'Original Gurih',
    ukuranGram: 500,
    hargaSatuan: 48000,
    stok: 14,
  };
  const rincian = hitungItemKeranjang({ produk, jumlah: 2 });
  assert.equal(rincian.dapatDiskonGrosir, false);
  assert.equal(rincian.potonganGrosir, 0);
  assert.equal(rincian.subtotalBersih, 96000);
});

test('menghitung diskon 12% untuk kemasan 500g minimal 3 bungkus', () => {
  const produk = {
    id: 'krp-4',
    kodeVarian: 'KRP-ORI-500',
    nama: 'Keripik Kentang Original Gurih',
    rasa: 'Original Gurih',
    ukuranGram: 500,
    hargaSatuan: 50000,
    stok: 10,
  };
  const rincian = hitungItemKeranjang({ produk, jumlah: 3 });
  assert.equal(rincian.persenDiskon, 12);
  assert.equal(rincian.potonganGrosir, 18000);
  assert.equal(rincian.subtotalBersih, 132000);
});

test('menolak pembayaran tunai ketika uang diterima lebih kecil dari total tagihan', () => {
  const item = {
    produk: {
      id: 'krp-1',
      kodeVarian: 'KRP-BAL-100',
      nama: 'Keripik Kentang Balado Pedas',
      rasa: 'Balado Pedas',
      ukuranGram: 100,
      hargaSatuan: 12000,
      stok: 20,
    },
    jumlah: 3,
  };
  const hasil = hitungPembayaran([item], 'TUNAI', 30000);
  assert.equal(hasil.valid, false);
  assert.match(hasil.pesanError, /Uang tunai kurang/);
});

test('menghitung kembalian tunai dan pembayaran QRIS pas secara akurat', () => {
  const item = {
    produk: {
      id: 'krp-1',
      kodeVarian: 'KRP-BAL-100',
      nama: 'Keripik Kentang Balado Pedas',
      rasa: 'Balado Pedas',
      ukuranGram: 100,
      hargaSatuan: 12000,
      stok: 20,
    },
    jumlah: 2,
  };
  const tunai = hitungPembayaran([item], 'TUNAI', 50000);
  assert.equal(tunai.valid, true);
  assert.equal(tunai.kembalian, 26000);

  const qris = hitungPembayaran([item], 'QRIS', 0);
  assert.equal(qris.valid, true);
  assert.equal(qris.uangDiterima, 24000);
  assert.equal(qris.kembalian, 0);
});

test('memvalidasi input produk baru untuk stok negatif dan harga terlalu rendah', () => {
  const gagalHarga = validasiInputProduk({
    kodeVarian: 'KRP-KEJ-250',
    nama: 'Keripik Keju',
    hargaSatuan: 500,
    stok: 10,
  });
  assert.equal(gagalHarga.valid, false);

  const gagalStok = validasiInputProduk({
    kodeVarian: 'KRP-KEJ-250',
    nama: 'Keripik Keju',
    hargaSatuan: 25000,
    stok: -1,
  });
  assert.equal(gagalStok.valid, false);

  const lolos = validasiInputProduk({
    kodeVarian: 'KRP-KEJ-250',
    nama: 'Keripik Kentang Keju',
    hargaSatuan: 29000,
    stok: 12,
  });
  assert.equal(lolos.valid, true);
});

test('menolak proses pembayaran apabila keranjang belanja masih kosong', () => {
  const kosong = hitungPembayaran([], 'TUNAI', 50000);
  assert.equal(kosong.valid, false);
});
