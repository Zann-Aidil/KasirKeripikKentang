import React from 'react';
import type { ProdukKeripik } from '../types/kasir.ts';
import { formatRupiah } from '../data/katalogKeripik.ts';
import { terjemahkanKodeKeripik } from '../utils/polaKodeKeripik.ts';

interface KatalogKeripikProps {
  produkList: ProdukKeripik[];
  totalProdukAsli: number;
  kataKunci: string;
  onKataKunciChange: (val: string) => void;
  filterRasa: string;
  onFilterRasaChange: (val: string) => void;
  jumlahDiKeranjang: Record<string, number>;
  sedangMemuat: boolean;
  errorMuat: string;
  onMuatUlang: () => void;
  onResetFilter: () => void;
  onTambahItem: (produk: ProdukKeripik) => void;
  onPindahKelola: () => void;
}

function ambilLabelStok(stok: number): { teks: string; kelas: string } {
  if (stok <= 0) {
    return {
      teks: 'Stok Habis (0)',
      kelas: 'bg-[#FEE2E2] text-[#7F1D1D] border-[#B91C1C]',
    };
  }
  if (stok <= 5) {
    return {
      teks: `Stok Menipis (${stok})`,
      kelas: 'bg-[#FEF3C7] text-[#78350F] border-[#B45309]',
    };
  }
  return {
    teks: `Tersedia (${stok})`,
    kelas: 'bg-[#DCFCE7] text-[#14532D] border-[#15803D]',
  };
}

export const KatalogKeripik: React.FC<KatalogKeripikProps> = ({
  produkList,
  totalProdukAsli,
  kataKunci,
  onKataKunciChange,
  filterRasa,
  onFilterRasaChange,
  jumlahDiKeranjang,
  sedangMemuat,
  errorMuat,
  onMuatUlang,
  onResetFilter,
  onTambahItem,
  onPindahKelola,
}) => {
  return (
    <section
      aria-labelledby="judul-katalog"
      className="bg-white border border-clayborder rounded-lg p-4 sm:p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-sand">
        <div>
          <h2 id="judul-katalog" className="text-lg font-bold text-ink">
            Daftar Varian Keripik
          </h2>
          <p className="text-sm text-charcoal">
            Pilih varian untuk dimasukkan ke keranjang transaksi. Diskon grosir dihitung otomatis.
          </p>
        </div>
        <button
          type="button"
          onClick={onMuatUlang}
          disabled={sedangMemuat}
          className="min-h-[44px] px-4 py-2 text-sm font-semibold rounded border border-clayborder bg-ivory text-ink hover:bg-sand disabled:opacity-60"
        >
          {sedangMemuat ? 'Memuat...' : 'Segarkan Katalog'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 my-4">
        <div className="sm:col-span-7">
          <label htmlFor="cari-produk" className="block text-sm font-semibold text-ink mb-1">
            Cari nama atau kode SKU
          </label>
          <input
            id="cari-produk"
            type="search"
            value={kataKunci}
            onChange={(e) => onKataKunciChange(e.target.value)}
            placeholder="Contoh: KRP-BAL-250 atau Keju"
            className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white text-ink placeholder:text-charcoal"
          />
        </div>
        <div className="sm:col-span-5">
          <label htmlFor="filter-rasa" className="block text-sm font-semibold text-ink mb-1">
            Filter varian rasa
          </label>
          <select
            id="filter-rasa"
            value={filterRasa}
            onChange={(e) => onFilterRasaChange(e.target.value)}
            className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white text-ink"
          >
            <option value="SEMUA">Semua Rasa</option>
            <option value="Balado Pedas">Balado Pedas</option>
            <option value="Original Gurih">Original Gurih</option>
            <option value="Keju Panggang">Keju Panggang</option>
            <option value="Rumput Laut">Rumput Laut</option>
          </select>
        </div>
      </div>

      {sedangMemuat && (
        <div
          role="status"
          aria-live="polite"
          className="p-6 rounded border border-clayborder bg-ivory text-center"
        >
          <p className="font-semibold text-ink">Memuat data stok dan harga keripik...</p>
          <p className="text-sm text-charcoal mt-1">Mohon tunggu sebentar sebelum memilih varian.</p>
        </div>
      )}

      {!sedangMemuat && errorMuat && (
        <div
          role="alert"
          className="p-5 rounded border border-[#B91C1C] bg-[#FEE2E2] text-[#7F1D1D]"
        >
          <p className="font-bold">Gagal memuat katalog produk</p>
          <p className="text-sm mt-1">{errorMuat}</p>
          <button
            type="button"
            onClick={onMuatUlang}
            className="mt-3 min-h-[44px] px-4 py-2 rounded bg-[#7F1D1D] text-white text-sm font-semibold hover:bg-[#611515]"
          >
            Coba Muat Ulang
          </button>
        </div>
      )}

      {!sedangMemuat && !errorMuat && totalProdukAsli === 0 && (
        <div className="p-6 rounded border border-clayborder bg-ivory text-center">
          <p className="font-bold text-ink">Belum ada produk keripik di katalog</p>
          <p className="text-sm text-charcoal mt-1">
            Tambahkan varian keripik baru terlebih dahulu agar transaksi kasir dapat dimulai.
          </p>
          <button
            type="button"
            onClick={onPindahKelola}
            className="mt-4 min-h-[44px] px-4 py-2 rounded bg-umber text-white text-sm font-semibold hover:bg-[#46270E]"
          >
            Buka Tab Kelola Stok
          </button>
        </div>
      )}

      {!sedangMemuat && !errorMuat && totalProdukAsli > 0 && produkList.length === 0 && (
        <div className="p-6 rounded border border-clayborder bg-ivory text-center">
          <p className="font-bold text-ink">Varian keripik tidak ditemukan</p>
          <p className="text-sm text-charcoal mt-1">
            Tidak ada produk yang cocok dengan kata kunci atau filter rasa yang dipilih.
          </p>
          <button
            type="button"
            onClick={onResetFilter}
            className="mt-4 min-h-[44px] px-4 py-2 rounded border border-clayborder bg-white text-ink text-sm font-semibold hover:bg-sand"
          >
            Reset Filter Pencarian
          </button>
        </div>
      )}

      {!sedangMemuat && !errorMuat && produkList.length > 0 && (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {produkList.map((produk) => {
            const diKeranjang = jumlahDiKeranjang[produk.id] ?? 0;
            const sisaBisaTambah = produk.stok - diKeranjang;
            const statusStok = ambilLabelStok(produk.stok);
            let keteranganGrosir = '';
            try {
              keteranganGrosir = terjemahkanKodeKeripik(produk.kodeVarian).keteranganDiskon;
            } catch {
              keteranganGrosir = `Kemasan ${produk.ukuranGram} gram`;
            }

            return (
              <li
                key={produk.id}
                className="flex flex-col justify-between p-4 rounded-md border border-clayborder bg-ivory"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-sand text-umber border border-clayborder">
                      {produk.kodeVarian}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded border ${statusStok.kelas}`}
                    >
                      {statusStok.teks}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink mt-2">{produk.nama}</h3>
                  <p className="text-xs text-charcoal mt-1">{keteranganGrosir}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-sand flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-bold text-umber">{formatRupiah(produk.hargaSatuan)}</p>
                    {diKeranjang > 0 && (
                      <p className="text-xs font-semibold text-charcoal">
                        Di keranjang: {diKeranjang} bks
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onTambahItem(produk)}
                    disabled={sisaBisaTambah <= 0}
                    className="min-h-[44px] px-4 py-2 rounded bg-umber text-white text-sm font-semibold hover:bg-[#46270E] disabled:bg-[#CFC6BA] disabled:text-[#4F473E]"
                  >
                    {sisaBisaTambah <= 0 ? 'Maksimal Stok' : 'Tambah'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
