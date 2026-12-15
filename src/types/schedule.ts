/** Status publik jadwal dari view v_schedule_cards (WC-06). */
export type SchedulePublicStatus = 'segera_dibuka' | 'dibuka' | 'penuh' | 'ditutup'

export interface ScheduleSubject {
  subject_id: number
  name: string
  duration_minutes: number
  /** Belum dikirim GET /schedules/{id}; tampil jika tersedia. */
  question_count?: number
}

/**
 * Data kartu jadwal yang aman untuk tamu: subset dari kartu di Customer\ScheduleController
 * (tanpa data pendaftaran anak). Dipakai di "Jadwal terdekat" beranda.
 */
export interface ScheduleCardBase {
  id: number
  name: string
  is_remedial: boolean
  registration_opens_at: string | null
  registration_closes_at: string | null
  starts_at: string
  ends_at: string
  total_minutes: number
  question_count: number
  quota: number
  registered_count: number
  seats_left: number
  public_status: SchedulePublicStatus
  subjects: ScheduleSubject[]
}

/** Kartu jadwal untuk orang tua yang sudah login (GET /schedules): ditambah status pendaftaran anak. */
export interface CustomerScheduleCard extends ScheduleCardBase {
  type: 'tryout' | 'remedial'
  is_free: boolean
  is_registered: boolean
  registration_id: number | null
  registration_status: string | null
  can_register: boolean
  /** Alasan tombol Daftar tidak aktif; 'profile_incomplete' → arahkan ke Profil (RB-05). */
  register_block_reason: 'registered' | 'not_open_yet' | 'closed' | 'full' | 'profile_incomplete' | null
}

/** GET /schedules/{id} */
export interface CustomerScheduleDetail extends CustomerScheduleCard {
  description: string | null
  /** WC-19. Belum dikirim backend; baris "Urutan soal" tampil jika tersedia. */
  shuffle_questions?: boolean
}
