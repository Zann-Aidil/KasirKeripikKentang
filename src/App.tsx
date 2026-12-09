import React, { useMemo, useState } from 'react';
import { KATALOG_AWAL_KERIPIK, formatRupiah } from './data/katalogKeripik.ts';
import type {
  ItemKeranjang,
  MetodeBayar,
  ProdukKeripik,
  StrukTransaksi,
} from './types/kasir.ts';
import { hitungItemKeranjang, hitungPembayaran } from './utils/polaKodeKeripik.ts';
import { KatalogKeripik } from './components/KatalogKeripik.tsx';
import { PanelStrukBayar } from './components/PanelStrukBayar.tsx';
import { FormKelolaProduk } from './components/FormKelolaProduk.tsx';

type TabAktif = 'kasir' | 'kelola';

export function App() {
  const [tabAktif, setTabAktif] = useState<TabAktif>('kasir');
  const [produkList, setProdukList] = useState<ProdukKeripik[]>(KATALOG_AWAL_KERIPIK);
  const [keranjang, setKeranjang] = useState<ItemKeranjang[]>([]);
  const [kataKunci, setKataKunci] = useState('');
  const [filterRasa, setFilterRasa] = useState('SEMUA');
  const [metode, setMetode] = useState<MetodeBayar>('TUNAI');
  const [uangDiterimaText, setUangDiterimaText] = useState('');
  const [strukAktif, setStrukAktif] = useState<StrukTransaksi | null>(null);
  const [riwayatNota, setRiwayatNota] = useState<StrukTransaksi[]>([]);
  const [sedangMemuat, setSedangMemuat] = useState(false);
  const [errorMuat, setErrorMuat] = useState('');

  const produkTersaring = useMemo(() => {
    const q = kataKunci.trim().toLowerCase();
    return produkList.filter((item) => {
      const cocokRasa = filterRasa === 'SEMUA' || item.rasa === filterRasa;
      const cocokKata =
        q === '' ||
        item.nama.toLowerCase().includes(q) ||
        item.kodeVarian.toLowerCase().includes(q);
      return cocokRasa && cocokKata;
    });
  }, [produkList, kataKunci, filterRasa]);

  const jumlahDiKeranjang = useMemo(() => {
    const peta: Record<string, number> = {};
    for (const item of keranjang) {
      peta[item.produk.id] = item.jumlah;
    }
    return peta;
  }, [keranjang]);

  const nominalUang = Number(uangDiterimaText || 0);
  const ringkasan = useMemo(
    () => hitungPembayaran(keranjang, metode, nominalUang),
    [keranjang, metode, nominalUang]
  );

  function handleMuatUlang() {
    setSedangMemuat(true);
    setErrorMuat('');
    window.setTimeout(() => {
      setSedangMemuat(false);
    }, 250);
  }

  function handleTambahItem(produk: ProdukKeripik) {
    setKeranjang((prev) => {
      const ada = prev.find((i) => i.produk.id === produk.id);
      if (ada) {
        if (ada.jumlah >= produk.stok) return prev;
        return prev.map((i) =>
          i.produk.id === produk.id ? { ...i, jumlah: i.jumlah + 1 } : i
        );
      }
      if (produk.stok <= 0) return prev;
      return [...prev, { produk, jumlah: 1 }];
    });
  }

  function handleUbahJumlah(produkId: string, delta: number) {
    setKeranjang((prev) =>
      prev
        .map((item) => {
          if (item.produk.id !== produkId) return item;
          const baru = item.jumlah + delta;
          if (baru > item.produk.stok) return item;
          return { ...item, jumlah: baru };
        })
        .filter((item) => item.jumlah > 0)
    );
  }

  function handleHapusItem(produkId: string) {
    setKeranjang((prev) => prev.filter((item) => item.produk.id !== produkId));
  }

  function handleProsesBayar(e: React.FormEvent) {
    e.preventDefault();
    if (!ringkasan.valid) return;

    const nomorNota = `KRP-${String(riwayatNota.length + 1).padStart(4, '0')}`;
    const strukBaru: StrukTransaksi = {
      nomorNota,
      waktuIso: new Date().toISOString(),
      items: keranjang.map(hitungItemKeranjang),
      ringkasan,
    };

    // Kurangi stok produk sesuai jumlah terjual agar transaksi berikutnya akurat.
    setProdukList((prev) =>
      prev.map((prod) => {
        const terjual = keranjang.find((k) => k.produk.id === prod.id)?.jumlah ?? 0;
        return terjual > 0 ? { ...prod, stok: Math.max(0, prod.stok - terjual) } : prod;
      })
    );

    setRiwayatNota((prev) => [strukBaru, ...prev]);
    setStrukAktif(strukBaru);
    setKeranjang([]);
    setUangDiterimaText('');
  }

  function handleSimpanProduk(produkBaru: ProdukKeripik) {
    setProdukList((prev) => {
      const ada = prev.some((p) => p.id === produkBaru.id);
      if (ada) {
        return prev.map((p) => (p.id === produkBaru.id ? produkBaru : p));
      }
      return [produkBaru, ...prev];
    });
    setKeranjang((prev) =>
      prev.map((item) =>
        item.produk.id === produkBaru.id ? { ...item, produk: produkBaru } : item
      )
    );
  }

  function handleHapusProduk(id: string) {
    setProdukList((prev) => prev.filter((p) => p.id !== id));
    setKeranjang((prev) => prev.filter((item) => item.produk.id !== id));
  }

  const totalPenjualanHariIni = riwayatNota.reduce(
    (acc, nota) => acc + nota.ringkasan.totalTagihan,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-ink">
      <a href="#konten-utama" className="skip-link">
        Lewati ke konten utama
      </a>

      <header className="bg-umber text-white border-b-4 border-chili">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Kasir Keripik Kentang
            </h1>
            <p className="text-sm text-[#F3EDE2]">
              Meja kasir penjualan harian, aturan diskon grosir kemasan, dan pencatatan stok.
            </p>
          </div>

          <nav aria-label="Navigasi modul kasir" className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTabAktif('kasir')}
              aria-current={tabAktif === 'kasir' ? 'page' : undefined}
              className={`min-h-[44px] px-4 py-2 rounded font-semibold text-sm border ${
                tabAktif === 'kasir'
                  ? 'bg-chili text-white border-white'
                  : 'bg-[#46270E] text-white border-[#8C6D53] hover:bg-[#3A200B]'
              }`}
            >
              Kasir Penjualan
            </button>
            <button
              type="button"
              onClick={() => setTabAktif('kelola')}
              aria-current={tabAktif === 'kelola' ? 'page' : undefined}
              className={`min-h-[44px] px-4 py-2 rounded font-semibold text-sm border ${
                tabAktif === 'kelola'
                  ? 'bg-chili text-white border-white'
                  : 'bg-[#46270E] text-white border-[#8C6D53] hover:bg-[#3A200B]'
              }`}
            >
              Kelola Stok & Harga ({produkList.length})
            </button>
            <a
              href="#ringkasan-shift"
              className="min-h-[44px] px-4 py-2 rounded font-semibold text-sm border border-[#8C6D53] bg-[#46270E] text-white hover:bg-[#3A200B] inline-flex items-center"
            >
              Riwayat Nota ({riwayatNota.length})
            </a>
          </nav>
        </div>
      </header>

      <main id="konten-utama" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {tabAktif === 'kasir' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <KatalogKeripik
                produkList={produkTersaring}
                totalProdukAsli={produkList.length}
                kataKunci={kataKunci}
                onKataKunciChange={setKataKunci}
                filterRasa={filterRasa}
                onFilterRasaChange={setFilterRasa}
                jumlahDiKeranjang={jumlahDiKeranjang}
                sedangMemuat={sedangMemuat}
                errorMuat={errorMuat}
                onMuatUlang={handleMuatUlang}
                onResetFilter={() => {
                  setKataKunci('');
                  setFilterRasa('SEMUA');
                }}
                onTambahItem={handleTambahItem}
                onPindahKelola={() => setTabAktif('kelola')}
              />
            </div>

            <div className="lg:col-span-5">
              <PanelStrukBayar
                keranjang={keranjang}
                metode={metode}
                uangDiterimaText={uangDiterimaText}
                ringkasan={ringkasan}
                strukAktif={strukAktif}
                onUbahJumlah={handleUbahJumlah}
                onHapusItem={handleHapusItem}
                onKosongkanKeranjang={() => setKeranjang([])}
                onUbahMetode={(m) => {
                  setMetode(m);
                  if (m === 'QRIS') setUangDiterimaText('');
                }}
                onUbahUangDiterima={setUangDiterimaText}
                onProsesBayar={handleProsesBayar}
                onTutupStruk={() => setStrukAktif(null)}
              />
            </div>
          </div>
        ) : (
          <FormKelolaProduk
            produkList={produkList}
            onSimpanProduk={handleSimpanProduk}
            onHapusProduk={handleHapusProduk}
          />
        )}

        <section
          id="ringkasan-shift"
          aria-labelledby="judul-riwayat"
          className="bg-white border border-clayborder rounded-lg p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-sand">
            <div>
              <h2 id="judul-riwayat" className="text-lg font-bold text-ink">
                Riwayat Nota Transaksi Sesi Ini
              </h2>
              <p className="text-sm text-charcoal">
                Catatan transaksi nyata yang selesai dibayar pada sesi kasir aktif.
              </p>
            </div>
            <p className="font-mono font-bold text-umber text-base">
              Total Sesi: {formatRupiah(totalPenjualanHariIni)}
            </p>
          </div>

          {riwayatNota.length === 0 ? (
            <p className="text-sm text-charcoal mt-4">
              Belum ada transaksi selesai pada sesi ini. Nota akan muncul di sini setelah pembayaran diproses.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-sand">
              {riwayatNota.map((nota) => (
                <li
                  key={nota.nomorNota}
                  className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-mono font-bold text-umber">{nota.nomorNota}</span>
                    <span className="mx-2 text-charcoal">|</span>
                    <span className="text-ink">
                      {nota.items.length} varian ({nota.ringkasan.metode})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-ink">
                      {formatRupiah(nota.ringkasan.totalTagihan)}
                    </span>
                    <button
                      type="button"
                      onClick={() => setStrukAktif(nota)}
                      className="min-h-[44px] px-3 py-1 rounded border border-clayborder bg-ivory text-xs font-semibold text-ink hover:bg-sand"
                    >
                      Lihat Struk
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <footer className="border-t border-clayborder bg-sand text-charcoal text-xs py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between gap-2">
          <p>Kasir Keripik Kentang: Pencatatan transaksi eceran dan grosir kemasan.</p>
          <p>Pola kode SKU aktif: KRP-BAL, KRP-ORI, KRP-KEJ, KRP-RPL (100g, 250g, 500g).</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
