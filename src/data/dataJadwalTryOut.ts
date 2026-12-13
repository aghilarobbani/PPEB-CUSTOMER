import type { ItemJadwalTryOut } from '../types/jadwalTryOut'

export const DATA_JADWAL_TRY_OUT: ItemJadwalTryOut[] = [
  {
    id: 'to-tka-3-pagi',
    bagian: 'akan_datang',
    judul: 'Try Out TKA #3 · Sesi pagi',
    jadwalTeks: 'Sabtu, 6 Des 2026 · 08.00–09.30 WITA',
    infoTengah: {
      label: 'Mulai dalam',
      nilai: '6 hari 14 jam 22 menit',
      sorotan: true,
    },
    status: 'terdaftar',
    aksiUtama: {
      label: 'Lihat instruksi',
      varian: 'outline',
      jenis: 'instruksi',
    },
    bisaBatalDaftar: true,
    batasBatalDaftarTeks: '5 Des 2026, 20.00 WITA',
  },
  {
    id: 'remedial-tka-1',
    bagian: 'akan_datang',
    judul: 'Remedial Try Out TKA #1',
    badge: 'remedial',
    jadwalTeks: 'Sabtu, 13 Des 2026 · 08.00–09.30 WITA',
    infoTengah: {
      label: 'Mulai dalam',
      nilai: '13 hari 14 jam',
      sorotan: true,
    },
    status: 'terdaftar',
    aksiUtama: {
      label: 'Lihat instruksi',
      varian: 'outline',
      jenis: 'instruksi',
    },
    bisaBatalDaftar: false,
  },
  {
    id: 'to-tka-2',
    bagian: 'riwayat',
    judul: 'Try Out TKA #2',
    jadwalTeks: 'Sabtu, 22 Nov 2026 · 08.00–09.30 WITA',
    infoTengah: {
      label: 'Skor',
      nilai: '78 · peringkat 5 dari 28',
      sorotan: false,
    },
    status: 'selesai',
    aksiUtama: {
      label: 'Lihat rapor',
      varian: 'utama',
      jenis: 'rapor',
    },
  },
  {
    id: 'to-tka-1',
    bagian: 'riwayat',
    judul: 'Try Out TKA #1',
    jadwalTeks: 'Sabtu, 15 Nov 2026 · 08.00–09.30 WITA',
    infoTengah: {
      label: 'Catatan',
      nilai: 'Tidak mengikuti try out',
      sorotan: false,
    },
    status: 'tidak_hadir',
    aksiUtama: {
      label: 'Lihat remedial',
      varian: 'outline',
      jenis: 'remedial',
    },
  },
]
