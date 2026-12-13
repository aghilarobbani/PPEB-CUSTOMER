import { useMemo, useState } from 'react'
import { DATA_JADWAL_TRY_OUT } from '../data/dataJadwalTryOut'
import type { ItemJadwalTryOut, StatusTryOut } from '../types/jadwalTryOut'

function getLabelStatus(status: StatusTryOut): string {
  switch (status) {
    case 'terdaftar':
      return 'Terdaftar'
    case 'sedang_mengerjakan':
      return 'Sedang dikerjakan'
    case 'selesai':
      return 'Selesai'
    case 'tidak_hadir':
      return 'Tidak hadir'
  }
}

function getBadgeStatusClass(status: StatusTryOut): string {
  switch (status) {
    case 'terdaftar':
      return 'bg-blue-50 text-[#2F6FED] border-blue-200'
    case 'sedang_mengerjakan':
      return 'bg-amber-50 text-amber-700 border-amber-200'
    case 'selesai':
      return 'bg-emerald-50 text-[#16A34A] border-emerald-200'
    case 'tidak_hadir':
      return 'bg-red-50 text-[#DC2626] border-red-200'
  }
}

export default function JadwalSayaPage() {
  const [daftarJadwal, setDaftarJadwal] = useState<ItemJadwalTryOut[]>(DATA_JADWAL_TRY_OUT)
  const [targetBatal, setTargetBatal] = useState<ItemJadwalTryOut | null>(null)
  const [pesanAksi, setPesanAksi] = useState<string | null>(null)

  const jadwalAkanDatang = useMemo(
    () => daftarJadwal.filter((item) => item.bagian === 'akan_datang'),
    [daftarJadwal],
  )

  const jadwalRiwayat = useMemo(
    () => daftarJadwal.filter((item) => item.bagian === 'riwayat'),
    [daftarJadwal],
  )

  function handleAksiUtama(item: ItemJadwalTryOut) {
    setPesanAksi(
      `Aksi "${item.aksiUtama.label}" (${item.aksiUtama.jenis}) dipilih untuk "${item.judul}".`,
    )
  }

  function handleKonfirmasiBatal() {
    if (!targetBatal) return
    const judulDibatalkan = targetBatal.judul
    setDaftarJadwal((prev) => prev.filter((jadwal) => jadwal.id !== targetBatal.id))
    setTargetBatal(null)
    setPesanAksi(`Pendaftaran "${judulDibatalkan}" telah dibatalkan.`)
  }

  function renderKartuJadwal(item: ItemJadwalTryOut) {
    const tombolUtamaClass =
      item.aksiUtama.varian === 'utama'
        ? 'bg-[#2F6FED] text-white hover:bg-blue-700 border border-[#2F6FED]'
        : 'bg-white text-[#1F2937] hover:bg-gray-50 border border-[#E5E7EB]'

    return (
      <article
        key={item.id}
        className="rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-xs transition"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-[#1F2937]">{item.judul}</h3>

              {item.badge === 'remedial' && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Remedial
                </span>
              )}

              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${getBadgeStatusClass(
                  item.status,
                )}`}
              >
                {getLabelStatus(item.status)}
              </span>
            </div>

            <p className="text-sm text-[#6B7280]">{item.jadwalTeks}</p>
          </div>

          <div className="rounded-lg bg-[#F5F7FA] px-4 py-2.5 lg:min-w-52">
            <p className="text-xs font-medium text-[#6B7280]">{item.infoTengah.label}</p>
            <p
              className={`mt-0.5 text-sm font-semibold ${
                item.infoTengah.sorotan ? 'text-[#2F6FED]' : 'text-[#1F2937]'
              }`}
            >
              {item.infoTengah.nilai}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            <button
              type="button"
              onClick={() => handleAksiUtama(item)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${tombolUtamaClass}`}
            >
              {item.aksiUtama.label}
            </button>

            {item.bisaBatalDaftar && (
              <button
                type="button"
                onClick={() => setTargetBatal(item)}
                className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-[#DC2626] transition hover:bg-red-50"
              >
                Batalkan
              </button>
            )}
          </div>
        </div>
      </article>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#1F2937]">Jadwal Saya</h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Pantau sesi try out yang akan datang beserta riwayat hasil dan kehadiran kamu.
        </p>
      </div>

      {pesanAksi && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-[#1F2937]"
        >
          <span>{pesanAksi}</span>
          <button
            type="button"
            onClick={() => setPesanAksi(null)}
            className="text-xs font-semibold text-[#2F6FED] hover:underline"
          >
            Tutup
          </button>
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1F2937]">Akan Datang</h2>
          <span className="text-xs font-medium text-[#6B7280]">
            {jadwalAkanDatang.length} jadwal
          </span>
        </div>

        {jadwalAkanDatang.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-6 text-center text-sm text-[#6B7280]">
            Belum ada jadwal try out yang akan datang.
          </div>
        ) : (
          <div className="space-y-3">{jadwalAkanDatang.map(renderKartuJadwal)}</div>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#1F2937]">Riwayat</h2>
          <span className="text-xs font-medium text-[#6B7280]">
            {jadwalRiwayat.length} sesi
          </span>
        </div>

        {jadwalRiwayat.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E7EB] bg-white p-6 text-center text-sm text-[#6B7280]">
            Belum ada riwayat try out.
          </div>
        ) : (
          <div className="space-y-3">{jadwalRiwayat.map(renderKartuJadwal)}</div>
        )}
      </section>

      {targetBatal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="judul-modal-batal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-xl">
            <h2 id="judul-modal-batal" className="text-lg font-bold text-[#1F2937]">
              Batalkan pendaftaran?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
              Kursi Bima di {targetBatal.judul} akan dikembalikan ke kuota. Pembatalan bisa
              dilakukan sampai pendaftaran ditutup (
              {targetBatal.batasBatalDaftarTeks ?? '5 Des 2026, 20.00 WITA'}).
            </p>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
              <span>
                Tahap: Nanti (WC-10). Belum dibangun di MVP-1; desain disiapkan agar alurnya
                tidak terlewat.
              </span>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTargetBatal(null)}
                className="rounded-lg border border-[#E5E7EB] bg-white px-4 py-2 text-xs font-semibold text-[#1F2937] transition hover:bg-gray-50"
              >
                Tidak jadi
              </button>
              <button
                type="button"
                onClick={handleKonfirmasiBatal}
                className="rounded-lg bg-[#2F6FED] px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Ya, batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
```[cite: 11]

Simpan ketiga file (`Ctrl + S`) lalu klik tombol **Batalkan** pada **Try Out TKA #3 · Sesi pagi** di browser untuk menguji modalnya. Jika ingin mengubah teks, perilaku tombol **Ya, batalkan**, atau menambahkan modal serupa untuk aksi lain, beri tahu saja.
