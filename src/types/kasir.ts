export type KodeRasa = 'BAL' | 'ORI' | 'KEJ' | 'RPL';

export type UkuranGram = 100 | 250 | 500;

export type MetodeBayar = 'TUNAI' | 'QRIS';

export interface ProdukKeripik {
  id: string;
  kodeVarian: string;
  nama: string;
  rasa: string;
  ukuranGram: UkuranGram;
  hargaSatuan: number;
  stok: number;
}

export interface InfoPolaKeripik {
  kodeVarian: string;
  kodeRasa: KodeRasa;
  namaRasa: string;
  ukuranGram: UkuranGram;
  labelKemasan: string;
  minimalGrosir: number;
  persenDiskon: number;
  keteranganDiskon: string;
}

export interface ItemKeranjang {
  produk: ProdukKeripik;
  jumlah: number;
}

export interface RincianItemTerhitung {
  id: string;
  kodeVarian: string;
  nama: string;
  labelKemasan: string;
  jumlah: number;
  hargaSatuan: number;
  subtotalKotor: number;
  persenDiskon: number;
  potonganGrosir: number;
  subtotalBersih: number;
  dapatDiskonGrosir: boolean;
}

export interface RingkasanPembayaran {
  totalKotor: number;
  totalDiskon: number;
  totalTagihan: number;
  metode: MetodeBayar;
  uangDiterima: number;
  kembalian: number;
  valid: boolean;
  pesanError: string;
}

export interface StrukTransaksi {
  nomorNota: string;
  waktuIso: string;
  items: RincianItemTerhitung[];
  ringkasan: RingkasanPembayaran;
}
