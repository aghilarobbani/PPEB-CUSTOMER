export type BagianJadwal = 'akan_datang' | 'riwayat'

export type JenisBadgeTryOut = 'remedial'

export type StatusTryOut =
  | 'terdaftar'
  | 'sedang_mengerjakan'
  | 'selesai'
  | 'tidak_hadir'

export type VarianTombolUtama = 'outline' | 'utama'

export type JenisAksiUtama = 'instruksi' | 'rapor' | 'remedial'

export interface ItemJadwalTryOut {
  id: string
  bagian: BagianJadwal
  judul: string
  badge?: JenisBadgeTryOut
  jadwalTeks: string
  infoTengah: {
    label: 'Mulai dalam' | 'Skor' | 'Catatan'
    nilai: string
    sorotan?: boolean
  }
  status: StatusTryOut
  aksiUtama: {
    label: 'Lihat instruksi' | 'Lihat rapor' | 'Lihat remedial'
    varian: VarianTombolUtama
    jenis: JenisAksiUtama
  }
  bisaBatalDaftar?: boolean
  batasBatalDaftarTeks?: string
}
