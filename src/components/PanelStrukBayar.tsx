import React, { useEffect, useRef } from 'react';
import type {
  ItemKeranjang,
  MetodeBayar,
  RingkasanPembayaran,
  StrukTransaksi,
} from '../types/kasir.ts';
import { formatRupiah } from '../data/katalogKeripik.ts';
import { hitungItemKeranjang } from '../utils/polaKodeKeripik.ts';

interface PanelStrukBayarProps {
  keranjang: ItemKeranjang[];
  metode: MetodeBayar;
  uangDiterimaText: string;
  ringkasan: RingkasanPembayaran;
  strukAktif: StrukTransaksi | null;
  onUbahJumlah: (produkId: string, delta: number) => void;
  onHapusItem: (produkId: string) => void;
  onKosongkanKeranjang: () => void;
  onUbahMetode: (metode: MetodeBayar) => void;
  onUbahUangDiterima: (nilai: string) => void;
  onProsesBayar: (e: React.FormEvent) => void;
  onTutupStruk: () => void;
}

export const PanelStrukBayar: React.FC<PanelStrukBayarProps> = ({
  keranjang,
  metode,
  uangDiterimaText,
  ringkasan,
  strukAktif,
  onUbahJumlah,
  onHapusItem,
  onKosongkanKeranjang,
  onUbahMetode,
  onUbahUangDiterima,
  onProsesBayar,
  onTutupStruk,
}) => {
  const tombolTutupRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!strukAktif) return;
    tombolTutupRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onTutupStruk();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [strukAktif, onTutupStruk]);

  const rincianItems = keranjang.map(hitungItemKeranjang);

  return (
    <aside
      aria-labelledby="judul-keranjang"
      className="bg-white border border-clayborder rounded-lg p-4 sm:p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-sand">
        <div>
          <h2 id="judul-keranjang" className="text-lg font-bold text-ink">
            Keranjang & Pembayaran
          </h2>
          <p className="text-sm text-charcoal">
            Periksa jumlah item sebelum menyelesaikan nota.
          </p>
        </div>
        {keranjang.length > 0 && (
          <button
            type="button"
            onClick={onKosongkanKeranjang}
            className="min-h-[44px] px-3 py-2 rounded border border-clayborder text-xs font-semibold text-ink hover:bg-sand"
          >
            Kosongkan
          </button>
        )}
      </div>

      {keranjang.length === 0 ? (
        <div className="p-5 rounded border border-clayborder bg-ivory text-center">
          <p className="font-bold text-ink">Keranjang transaksi masih kosong</p>
          <p className="text-sm text-charcoal mt-1">
            Klik tombol Tambah pada salah satu varian keripik di sebelah kiri untuk mulai mencatat pesanan.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-sand">
          {rincianItems.map((item, idx) => {
            const stokMaks = keranjang[idx]?.produk.stok ?? item.jumlah;
            return (
              <li key={item.id} className="py-3 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-ink">{item.nama}</p>
                    <p className="text-xs text-charcoal">
                      <span className="font-mono">{item.kodeVarian}</span> |{' '}
                      {formatRupiah(item.hargaSatuan)} / bks
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onHapusItem(item.id)}
                    aria-label={`Hapus ${item.nama} dari keranjang`}
                    className="min-h-[44px] min-w-[44px] px-2 rounded border border-clayborder text-xs font-semibold text-ink hover:bg-[#FEE2E2] hover:text-[#7F1D1D]"
                  >
                    Hapus
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUbahJumlah(item.id, -1)}
                      aria-label={`Kurangi jumlah ${item.nama}`}
                      className="min-h-[44px] min-w-[44px] rounded border border-clayborder bg-ivory font-bold text-ink hover:bg-sand"
                    >
                      -
                    </button>
                    <span className="min-w-[36px] text-center font-mono font-bold text-ink">
                      {item.jumlah}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUbahJumlah(item.id, 1)}
                      disabled={item.jumlah >= stokMaks}
                      aria-label={`Tambah jumlah ${item.nama}`}
                      className="min-h-[44px] min-w-[44px] rounded border border-clayborder bg-ivory font-bold text-ink hover:bg-sand disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-bold text-ink">{formatRupiah(item.subtotalBersih)}</p>
                    {item.dapatDiskonGrosir && (
                      <p className="text-xs font-semibold text-[#14532D]">
                        Hemat {item.persenDiskon}% (-{formatRupiah(item.potonganGrosir)})
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <div className="p-4 rounded bg-ivory border border-clayborder space-y-2 text-sm">
        <div className="flex justify-between text-charcoal">
          <span>Subtotal kotor</span>
          <span className="font-mono">{formatRupiah(ringkasan.totalKotor)}</span>
        </div>
        <div className="flex justify-between text-[#14532D] font-semibold">
          <span>Diskon grosir kemasan</span>
          <span className="font-mono">-{formatRupiah(ringkasan.totalDiskon)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-sand">
          <span>Total Tagihan</span>
          <span className="font-mono text-umber">{formatRupiah(ringkasan.totalTagihan)}</span>
        </div>
      </div>

      <form onSubmit={onProsesBayar} className="space-y-4">
        <fieldset>
          <legend className="text-sm font-bold text-ink mb-2">Metode Pembayaran</legend>
          <div className="grid grid-cols-2 gap-3">
            <label className="min-h-[44px] flex items-center gap-2 px-3 py-2 rounded border border-clayborder bg-ivory font-semibold text-sm text-ink">
              <input
                type="radio"
                name="metode-bayar"
                value="TUNAI"
                checked={metode === 'TUNAI'}
                onChange={() => onUbahMetode('TUNAI')}
              />
              <span>Tunai</span>
            </label>
            <label className="min-h-[44px] flex items-center gap-2 px-3 py-2 rounded border border-clayborder bg-ivory font-semibold text-sm text-ink">
              <input
                type="radio"
                name="metode-bayar"
                value="QRIS"
                checked={metode === 'QRIS'}
                onChange={() => onUbahMetode('QRIS')}
              />
              <span>QRIS</span>
            </label>
          </div>
        </fieldset>

        {metode === 'TUNAI' && (
          <div>
            <label htmlFor="uang-diterima" className="block text-sm font-bold text-ink mb-1">
              Uang Diterima (Rp)
            </label>
            <input
              id="uang-diterima"
              type="number"
              min={0}
              step={500}
              value={uangDiterimaText}
              onChange={(e) => onUbahUangDiterima(e.target.value)}
              placeholder="Masukkan nominal uang tunai"
              className="w-full min-h-[44px] px-3 py-2 rounded border border-clayborder bg-white text-ink font-mono"
            />
            <div className="flex flex-wrap gap-2 mt-2">
              <button
                type="button"
                disabled={ringkasan.totalTagihan <= 0}
                onClick={() => onUbahUangDiterima(String(ringkasan.totalTagihan))}
                className="min-h-[44px] px-3 py-1 rounded border border-clayborder bg-ivory text-xs font-semibold text-ink hover:bg-sand disabled:opacity-50"
              >
                Uang Pas
              </button>
              <button
                type="button"
                onClick={() => onUbahUangDiterima('50000')}
                className="min-h-[44px] px-3 py-1 rounded border border-clayborder bg-ivory text-xs font-semibold text-ink hover:bg-sand"
              >
                Rp50.000
              </button>
              <button
                type="button"
                onClick={() => onUbahUangDiterima('100000')}
                className="min-h-[44px] px-3 py-1 rounded border border-clayborder bg-ivory text-xs font-semibold text-ink hover:bg-sand"
              >
                Rp100.000
              </button>
            </div>
          </div>
        )}

        {keranjang.length > 0 && !ringkasan.valid && ringkasan.pesanError && (
          <div
            role="alert"
            className="p-3 rounded border border-[#B91C1C] bg-[#FEE2E2] text-sm font-semibold text-[#7F1D1D]"
          >
            {ringkasan.pesanError}
          </div>
        )}

        {ringkasan.valid && (
          <div className="p-3 rounded border border-[#15803D] bg-[#DCFCE7] text-sm font-semibold text-[#14532D] flex justify-between">
            <span>{metode === 'QRIS' ? 'Pembayaran QRIS pas' : 'Kembalian'}</span>
            <span className="font-mono">{formatRupiah(ringkasan.kembalian)}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!ringkasan.valid}
          className="w-full min-h-[48px] px-4 py-3 rounded bg-chili text-white font-bold text-base hover:bg-[#8A220E] disabled:bg-[#CFC6BA] disabled:text-[#4F473E]"
        >
          Proses Bayar & Cetak Struk
        </button>
      </form>

      {strukAktif && (
        <div
          className="fixed inset-0 z-50 bg-ink/60 flex items-center justify-center p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-struk"
            className="bg-white border-2 border-ink rounded-lg max-w-md w-full p-5 shadow-lg max-h-[90vh] overflow-y-auto"
          >
            <div id="area-cetak-struk">
              <div className="text-center border-b border-dashed border-clayborder pb-3">
                <h3 id="judul-struk" className="text-lg font-bold text-ink">
                  Struk Penjualan Keripik Kentang
                </h3>
                <p className="text-xs font-mono text-charcoal mt-1">
                  Nota: {strukAktif.nomorNota}
                </p>
                <p className="text-xs text-charcoal">
                  {new Date(strukAktif.waktuIso).toLocaleString('id-ID')}
                </p>
              </div>

              <ul className="divide-y divide-sand my-3 text-sm">
                {strukAktif.items.map((item) => (
                  <li key={item.id} className="py-2 flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-ink">{item.nama}</p>
                      <p className="text-xs text-charcoal">
                        {item.jumlah} x {formatRupiah(item.hargaSatuan)}
                        {item.dapatDiskonGrosir ? ` (Diskon ${item.persenDiskon}%)` : ''}
                      </p>
                    </div>
                    <p className="font-mono font-bold text-ink">
                      {formatRupiah(item.subtotalBersih)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="border-t border-dashed border-clayborder pt-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Total Tagihan</span>
                  <span className="font-mono font-bold">
                    {formatRupiah(strukAktif.ringkasan.totalTagihan)}
                  </span>
                </div>
                <div className="flex justify-between text-charcoal">
                  <span>Metode ({strukAktif.ringkasan.metode})</span>
                  <span className="font-mono">
                    {formatRupiah(strukAktif.ringkasan.uangDiterima)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#14532D]">
                  <span>Kembalian</span>
                  <span className="font-mono">
                    {formatRupiah(strukAktif.ringkasan.kembalian)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 min-h-[44px] px-4 py-2 rounded bg-umber text-white font-semibold hover:bg-[#46270E]"
              >
                Cetak Struk
              </button>
              <button
                ref={tombolTutupRef}
                type="button"
                onClick={onTutupStruk}
                className="flex-1 min-h-[44px] px-4 py-2 rounded border border-clayborder bg-ivory text-ink font-semibold hover:bg-sand"
              >
                Tutup (Esc)
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
