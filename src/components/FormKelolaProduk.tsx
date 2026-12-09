import React, { useState } from 'react';
import type { ProdukKeripik, UkuranGram } from '../types/kasir.ts';
import { formatRupiah } from '../data/katalogKeripik.ts';
import { terjemahkanKodeKeripik, validasiInputProduk } from '../utils/polaKodeKeripik.ts';

interface FormKelolaProdukProps {
  produkList: ProdukKeripik[];
  onSimpanProduk: (produk: ProdukKeripik) => void;
  onHapusProduk: (id: string) => void;
}

export const FormKelolaProduk: React.FC<FormKelolaProdukProps> = ({
  produkList,
  onSimpanProduk,
  onHapusProduk,
}) => {
  const [editId, setEditId] = useState<string | null>(null);
  const [kodeVarian, setKodeVarian] = useState('KRP-BAL-250');
  const [nama, setNama] = useState('');
  const [hargaText, setHargaText] = useState('25000');
  const [stokText, setStokText] = useState('15');
  const [pesanError, setPesanError] = useState('');
  const [pesanSukses, setPesanSukses] = useState('');

  let pratinjauPola = '';
  let polaValid = false;
  try {
    const info = terjemahkanKodeKeripik(kodeVarian);
    pratinjauPola = `${info.namaRasa}, ${info.labelKemasan}. ${info.keteranganDiskon}.`;
    polaValid = true;
  } catch (err) {
    pratinjauPola = err instanceof Error ? err.message : 'Format kode varian belum valid.';
  }

  function mulaiEdit(produk: ProdukKeripik) {
    setEditId(produk.id);
    setKodeVarian(produk.kodeVarian);
    setNama(produk.nama);
    setHargaText(String(produk.hargaSatuan));
    setStokText(String(produk.stok));
    setPesanError('');
    setPesanSukses('');
  }

  function resetForm() {
    setEditId(null);
    setKodeVarian('KRP-BAL-250');
    setNama('');
    setHargaText('25000');
    setStokText('15');
    setPesanError('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPesanError('');
    setPesanSukses('');

    const hargaSatuan = Number(hargaText);
    const stok = Number(stokText);
    const cek = validasiInputProduk({
      kodeVarian,
      nama,
      hargaSatuan,
      stok,
    });

    if (!cek.valid) {
      setPesanError(cek.pesanError);
      return;
    }

    const info = terjemahkanKodeKeripik(kodeVarian);
    const duplikat = produkList.find(
      (p) => p.kodeVarian === info.kodeVarian && p.id !== editId
    );
    if (duplikat) {
      setPesanError(
        `Kode varian ${info.kodeVarian} sudah terdaftar (${duplikat.nama}). Edit produk yang ada atau pakai kode ukuran lain.`
      );
      return;
    }

    const produkBaru: ProdukKeripik = {
      id: editId ?? `krp-${Date.now()}`,
      kodeVarian: info.kodeVarian,
      nama: nama.trim(),
      rasa: info.namaRasa,
      ukuranGram: info.ukuranGram as UkuranGram,
      hargaSatuan,
      stok,
    };

    onSimpanProduk(produkBaru);
    setPesanSukses(
      editId
        ? `Perubahan stok dan harga ${produkBaru.kodeVarian} tersimpan.`
        : `Varian baru ${produkBaru.kodeVarian} ditambahkan ke katalog.`
    );
    resetForm();
  }

  return (
    <section
      aria-labelledby="judul-kelola"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
    >
      <div className="lg:col-span-5 bg-white border border-clayborder rounded-lg p-5">
        <h2 id="judul-kelola" className="text-lg font-bold text-ink">
          {editId ? 'Ubah Data Varian Keripik' : 'Tambah Varian Keripik Baru'}
        </h2>
        <p className="text-sm text-charcoal mt-1">
          Kode SKU mengikuti pola <span className="font-mono font-semibold">KRP-RASA-GRAM</span> untuk menerjemahkan rasa dan diskon grosir.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="input-kode-varian" className="block text-sm font-bold text-ink mb-1">
              Kode Varian (SKU)
            </label>
            <input
              id="input-kode-varian"
              type="text"
              value={kodeVarian}
              onChange={(e) => setKodeVarian(e.target.value)}
              placeholder="KRP-BAL-250"
              required
              className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white font-mono text-ink"
            />
            <p
              className={`text-xs mt-1 font-semibold ${
                polaValid ? 'text-[#14532D]' : 'text-[#7F1D1D]'
              }`}
            >
              {pratinjauPola}
            </p>
          </div>

          <div>
            <label htmlFor="input-nama-produk" className="block text-sm font-bold text-ink mb-1">
              Nama Produk Keripik
            </label>
            <input
              id="input-nama-produk"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Keripik Kentang Balado Pedas"
              required
              className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white text-ink"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="input-harga" className="block text-sm font-bold text-ink mb-1">
                Harga Satuan (Rp)
              </label>
              <input
                id="input-harga"
                type="number"
                min={1000}
                step={500}
                value={hargaText}
                onChange={(e) => setHargaText(e.target.value)}
                required
                className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white font-mono text-ink"
              />
            </div>
            <div>
              <label htmlFor="input-stok" className="block text-sm font-bold text-ink mb-1">
                Jumlah Stok
              </label>
              <input
                id="input-stok"
                type="number"
                min={0}
                step={1}
                value={stokText}
                onChange={(e) => setStokText(e.target.value)}
                required
                className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white font-mono text-ink"
              />
            </div>
          </div>

          {pesanError && (
            <div
              role="alert"
              className="p-3 rounded border border-[#B91C1C] bg-[#FEE2E2] text-sm font-semibold text-[#7F1D1D]"
            >
              {pesanError}
            </div>
          )}

          {pesanSukses && (
            <div
              role="status"
              className="p-3 rounded border border-[#15803D] bg-[#DCFCE7] text-sm font-semibold text-[#14532D]"
            >
              {pesanSukses}
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2 rounded bg-umber text-white font-bold hover:bg-[#46270E]"
            >
              {editId ? 'Simpan Perubahan' : 'Tambahkan Varian'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[44px] px-4 py-2 rounded border border-clayborder bg-ivory text-ink font-semibold hover:bg-sand"
              >
                Batal Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-7 bg-white border border-clayborder rounded-lg p-5">
        <h3 className="text-lg font-bold text-ink">Daftar Stok Tersimpan ({produkList.length})</h3>
        <p className="text-sm text-charcoal mt-1">
          Pilih Ubah untuk memperbarui harga atau menambah stok masuk harian.
        </p>

        {produkList.length === 0 ? (
          <div className="mt-4 p-5 rounded border border-clayborder bg-ivory text-center">
            <p className="font-bold text-ink">Daftar stok kosong</p>
            <p className="text-sm text-charcoal mt-1">
              Gunakan formulir di sebelah kiri untuk menambahkan varian keripik pertama.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b-2 border-clayborder text-ink">
                  <th className="py-2 pr-3 font-bold">Kode SKU</th>
                  <th className="py-2 pr-3 font-bold">Varian & Kemasan</th>
                  <th className="py-2 pr-3 font-bold">Harga</th>
                  <th className="py-2 pr-3 font-bold">Stok</th>
                  <th className="py-2 font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {produkList.map((produk) => (
                  <tr key={produk.id}>
                    <td className="py-3 pr-3 font-mono font-semibold text-umber">
                      {produk.kodeVarian}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-ink">{produk.nama}</p>
                      <p className="text-xs text-charcoal">{produk.ukuranGram} gram</p>
                    </td>
                    <td className="py-3 pr-3 font-mono text-ink">
                      {formatRupiah(produk.hargaSatuan)}
                    </td>
                    <td className="py-3 pr-3 font-mono font-bold text-ink">{produk.stok}</td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => mulaiEdit(produk)}
                          className="min-h-[44px] px-3 py-1 rounded border border-clayborder bg-ivory text-xs font-semibold text-ink hover:bg-sand"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => onHapusProduk(produk.id)}
                          className="min-h-[44px] px-3 py-1 rounded border border-[#B91C1C] bg-[#FEE2E2] text-xs font-semibold text-[#7F1D1D] hover:bg-[#FECACA]"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
