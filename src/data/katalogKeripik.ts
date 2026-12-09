import type { ProdukKeripik } from '../types/kasir.ts';

export const KATALOG_AWAL_KERIPIK: ProdukKeripik[] = [
  {
    id: 'krp-1',
    kodeVarian: 'KRP-BAL-100',
    nama: 'Keripik Kentang Balado Pedas',
    rasa: 'Balado Pedas',
    ukuranGram: 100,
    hargaSatuan: 12000,
    stok: 45,
  },
  {
    id: 'krp-2',
    kodeVarian: 'KRP-BAL-250',
    nama: 'Keripik Kentang Balado Pedas',
    rasa: 'Balado Pedas',
    ukuranGram: 250,
    hargaSatuan: 27000,
    stok: 24,
  },
  {
    id: 'krp-3',
    kodeVarian: 'KRP-ORI-100',
    nama: 'Keripik Kentang Original Gurih',
    rasa: 'Original Gurih',
    ukuranGram: 100,
    hargaSatuan: 11000,
    stok: 52,
  },
  {
    id: 'krp-4',
    kodeVarian: 'KRP-ORI-500',
    nama: 'Keripik Kentang Original Gurih',
    rasa: 'Original Gurih',
    ukuranGram: 500,
    hargaSatuan: 48000,
    stok: 14,
  },
  {
    id: 'krp-5',
    kodeVarian: 'KRP-KEJ-250',
    nama: 'Keripik Kentang Keju Panggang',
    rasa: 'Keju Panggang',
    ukuranGram: 250,
    hargaSatuan: 29000,
    stok: 18,
  },
  {
    id: 'krp-6',
    kodeVarian: 'KRP-RPL-250',
    nama: 'Keripik Kentang Rumput Laut',
    rasa: 'Rumput Laut',
    ukuranGram: 250,
    hargaSatuan: 28000,
    stok: 4,
  },
  {
    id: 'krp-7',
    kodeVarian: 'KRP-BAL-500',
    nama: 'Keripik Kentang Balado Pedas',
    rasa: 'Balado Pedas',
    ukuranGram: 500,
    hargaSatuan: 51000,
    stok: 9,
  },
  {
    id: 'krp-8',
    kodeVarian: 'KRP-RPL-100',
    nama: 'Keripik Kentang Rumput Laut',
    rasa: 'Rumput Laut',
    ukuranGram: 100,
    hargaSatuan: 12500,
    stok: 0,
  },
];

export function formatRupiah(nominal: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(nominal);
}
