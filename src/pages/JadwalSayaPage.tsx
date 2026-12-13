import { useMemo, useState } from 'react'
import { DATA_JADWAL_TRY_OUT } from '../data/dataJadwalTryOut'
import { ItemJadwalTryOut, StatusTryOut } from '../types/jadwalTryOut'

const KONFIG_STATUS: Record<
  StatusTryOut,
  { label: string; kelasBadge: string }
> = {
  terdaftar: {
    label: 'Terdaftar',
    kelasBadge: 'bg-blue-50 text-blue-600 border-blue-100',
  },
  sedang_mengerjakan: {
    label: 'Sedang mengerjakan',
    kelasBadge: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  selesai: {
    label: 'Selesai',
    kelasBadge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  tidak_hadir: {
    label: 'Tidak hadir',
    kelasBadge: 'bg-slate-100 text-slate-600 border-slate-200',
  },
}

const DAFTAR_KETERANGAN_STATUS = [
  {
    status: 'terdaftar' as StatusTryOut,
    deskripsi: 'Sudah daftar, menunggu jam mulai',
  },
  {
    status: 'sedang_mengerjakan' as StatusTryOut,
    deskripsi: 'Anak sedang di ruang try out',
  },
  {
    status: 'selesai' as StatusTryOut,
    deskripsi: 'Jawaban terkumpul, rapor terbuka setelah jadwal berakhir',
  },
  {
    status: 'tidak_hadir' as StatusTryOut,
    deskripsi: 'Tidak memulai sampai jadwal berakhir',
  },
]

export default function JadwalSayaPage() {
  const [daftarTryOut, setDaftarTryOut] =
    useState<ItemJadwalTryOut[]>(DATA_JADWAL_TRY_OUT)

  const akanDatang = useMemo(
    () => daftarTryOut.filter((item) => item.bagian === 'akan_datang'),
    [daftarTryOut]
  )

  const riwayat = useMemo(
    () => daftarTryOut.filter((item) => item.bagian === 'riwayat'),
    [daftarTryOut]
  )

  const tanganiAksiUtama = (item: ItemJadwalTryOut) => {
    console.log('Aksi utama:', item.aksiUtama.jenis, item.id)
  }

  const tanganiBatalDaftar = (item: ItemJadwalTryOut) => {
    setDaftarTryOut((prev) => prev.filter((tryout) => tryout.id !== item.id))
  }

  const renderKartu = (item: ItemJadwalTryOut) => {
    const statusInfo = KONFIG_STATUS[item.status]
    const kelasTombol =
      item.aksiUtama.varian === 'utama'
        ? 'bg-blue-600 hover:bg-blue-700 text-white border border-blue-600'
        : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-300'

    return (
      <div
        key={item.id}
        className="rounded-xl border border-slate-200 bg-white px-5 py-4"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900">
                {item.judul}
              </h3>
              {item.badge === 'remedial' && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Remedial
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">{item.jadwalTeks}</p>
          </div>

          <div className="md:w-56">
            <p className="text-xs text-slate-400">{item.infoTengah.label}</p>
            <p
              className={`mt-0.5 text-sm font-semibold ${
                item.infoTengah.sorotan ? 'text-blue-600' : 'text-slate-800'
              }`}
            >
              {item.infoTengah.nilai}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusInfo.kelasBadge}`}
            >
              {statusInfo.label}
            </span>

            <div className="flex flex-col items-end">
              <button
                type="button"
                onClick={() => tanganiAksiUtama(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${kelasTombol}`}
              >
                {item.aksiUtama.label}
              </button>

              {item.bisaBatalDaftar && (
                <button
                  type="button"
                  onClick={() => tanganiBatalDaftar(item)}
                  className="mt-1.5 text-xs font-medium text-red-500 hover:text-red-600"
                >
                  Batal daftar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Jadwal Saya</h1>
        <p className="mt-1 text-sm text-slate-500">
          Try out yang diikuti Bima.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800">Akan datang</h2>
        {akanDatang.length > 0 ? (
          <div className="space-y-3">{akanDatang.map(renderKartu)}</div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">
            Belum ada jadwal try out yang akan datang.
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-800">Riwayat</h2>
        {riwayat.length > 0 ? (
          <div className="space-y-3">{riwayat.map(renderKartu)}</div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-6 text-sm text-slate-500">
            Belum ada riwayat try out.
          </div>
        )}
      </section>

      <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
        <h2 className="text-sm font-semibold text-slate-800">
          Keterangan status
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2.5">
          {DAFTAR_KETERANGAN_STATUS.map((ket) => {
            const info = KONFIG_STATUS[ket.status]
            return (
              <div
                key={ket.status}
                className="flex items-center gap-2 text-xs"
              >
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-medium ${info.kelasBadge}`}
                >
                  {info.label}
                </span>
                <span className="text-slate-500">{ket.deskripsi}</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
