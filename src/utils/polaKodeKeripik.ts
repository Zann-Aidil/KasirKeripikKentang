import type {
  InfoPolaKeripik,
  ItemKeranjang,
  KodeRasa,
  MetodeBayar,
  RincianItemTerhitung,
  RingkasanPembayaran,
  UkuranGram,
} from '../types/kasir.ts';

const PETA_RASA: Record<KodeRasa, string> = {
  BAL: 'Balado Pedas',
  ORI: 'Original Gurih',
  KEJ: 'Keju Panggang',
  RPL: 'Rumput Laut',
};

const ATURAN_KEMASAN: Record<
  UkuranGram,
  { labelKemasan: string; minimalGrosir: number; persenDiskon: number }
> = {
  100: { labelKemasan: 'Kemasan 100 gram (Pouch Kecil)', minimalGrosir: 10, persenDiskon: 8 },
  250: { labelKemasan: 'Kemasan 250 gram (Pouch Sedang)', minimalGrosir: 5, persenDiskon: 10 },
  500: { labelKemasan: 'Kemasan 500 gram (Bal Besar)', minimalGrosir: 3, persenDiskon: 12 },
};

export function terjemahkanKodeKeripik(kodeMentah: string): InfoPolaKeripik {
  const kode = kodeMentah.trim().toUpperCase();
  const cocok = /^KRP-(BAL|ORI|KEJ|RPL)-(100|250|500)$/.exec(kode);
  if (!cocok) {
    throw new Error(
      `Format kode varian "${kodeMentah}" tidak valid. Gunakan pola KRP-[BAL|ORI|KEJ|RPL]-[100|250|500].`
    );
  }

  const kodeRasa = cocok[1] as KodeRasa;
  const ukuranGram = Number(cocok[2]) as UkuranGram;
  const namaRasa = PETA_RASA[kodeRasa];
  const aturan = ATURAN_KEMASAN[ukuranGram];

  return {
    kodeVarian: kode,
    kodeRasa,
    namaRasa,
    ukuranGram,
    labelKemasan: aturan.labelKemasan,
    minimalGrosir: aturan.minimalGrosir,
    persenDiskon: aturan.persenDiskon,
    keteranganDiskon: `Diskon ${aturan.persenDiskon}% otomatis untuk pembelian minimal ${aturan.minimalGrosir} bungkus`,
  };
}

export function hitungItemKeranjang(item: ItemKeranjang): RincianItemTerhitung {
  const info = terjemahkanKodeKeripik(item.produk.kodeVarian);
  const jumlah = Math.max(0, Math.floor(item.jumlah));
  const subtotalKotor = item.produk.hargaSatuan * jumlah;
  const dapatDiskonGrosir = jumlah >= info.minimalGrosir;
  const persenDiskon = dapatDiskonGrosir ? info.persenDiskon : 0;
  const potonganGrosir = Math.round((subtotalKotor * persenDiskon) / 100);
  const subtotalBersih = subtotalKotor - potonganGrosir;

  return {
    id: item.produk.id,
    kodeVarian: info.kodeVarian,
    nama: item.produk.nama,
    labelKemasan: info.labelKemasan,
    jumlah,
    hargaSatuan: item.produk.hargaSatuan,
    subtotalKotor,
    persenDiskon,
    potonganGrosir,
    subtotalBersih,
    dapatDiskonGrosir,
  };
}

export function hitungPembayaran(
  items: ItemKeranjang[],
  metode: MetodeBayar,
  uangDiterima: number
): RingkasanPembayaran {
  const rincian = items.map(hitungItemKeranjang).filter((item) => item.jumlah > 0);
  const totalKotor = rincian.reduce((acc, cur) => acc + cur.subtotalKotor, 0);
  const totalDiskon = rincian.reduce((acc, cur) => acc + cur.potonganGrosir, 0);
  const totalTagihan = totalKotor - totalDiskon;

  if (rincian.length === 0 || totalTagihan <= 0) {
    return {
      totalKotor: 0,
      totalDiskon: 0,
      totalTagihan: 0,
      metode,
      uangDiterima: 0,
      kembalian: 0,
      valid: false,
      pesanError: 'Keranjang masih kosong. Pilih minimal satu varian keripik terlebih dahulu.',
    };
  }

  if (metode === 'QRIS') {
    return {
      totalKotor,
      totalDiskon,
      totalTagihan,
      metode,
      uangDiterima: totalTagihan,
      kembalian: 0,
      valid: true,
      pesanError: '',
    };
  }

  if (!Number.isFinite(uangDiterima) || uangDiterima <= 0) {
    return {
      totalKotor,
      totalDiskon,
      totalTagihan,
      metode,
      uangDiterima: 0,
      kembalian: 0,
      valid: false,
      pesanError: 'Masukkan nominal uang tunai yang diterima dari pembeli.',
    };
  }

  if (uangDiterima < totalTagihan) {
    const kurang = totalTagihan - uangDiterima;
    return {
      totalKotor,
      totalDiskon,
      totalTagihan,
      metode,
      uangDiterima,
      kembalian: 0,
      valid: false,
      pesanError: `Uang tunai kurang Rp${kurang.toLocaleString('id-ID')}. Tambahkan pembayaran atau ganti ke QRIS.`,
    };
  }

  return {
    totalKotor,
    totalDiskon,
    totalTagihan,
    metode,
    uangDiterima,
    kembalian: uangDiterima - totalTagihan,
    valid: true,
    pesanError: '',
  };
}

export function validasiInputProduk(input: {
  kodeVarian: string;
  nama: string;
  hargaSatuan: number;
  stok: number;
}): { valid: boolean; pesanError: string } {
  try {
    terjemahkanKodeKeripik(input.kodeVarian);
  } catch (err) {
    return {
      valid: false,
      pesanError: err instanceof Error ? err.message : 'Kode varian tidak valid.',
    };
  }

  if (input.nama.trim().length < 3) {
    return {
      valid: false,
      pesanError: 'Nama produk minimal 3 karakter.',
    };
  }

  if (!Number.isFinite(input.hargaSatuan) || input.hargaSatuan < 1000) {
    return {
      valid: false,
      pesanError: 'Harga satuan minimal Rp1.000.',
    };
  }

  if (!Number.isInteger(input.stok) || input.stok < 0) {
    return {
      valid: false,
      pesanError: 'Stok harus berupa bilangan bulat nol atau lebih.',
    };
  }

  return { valid: true, pesanError: '' };
}
