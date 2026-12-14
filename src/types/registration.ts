/** Status pendaftaran MVP (PRD 5.3). */
export type RegistrationStatus = 'registered' | 'in_progress' | 'finished' | 'absent'

/** Alasan tombol Mulai belum aktif (WC-13, RB-04, RB-06). */
export type StartBlockReason = 'not_allowed' | 'not_started' | 'ended' | 'question_set_not_ready' | null

/** Satu item GET /my-registrations (RegistrationController@item). */
export interface MyRegistration {
  id: number
  status: RegistrationStatus
  registered_at: string | null
  schedule: {
    id: number
    type: 'tryout' | 'remedial'
    is_remedial: boolean
    name: string
    starts_at: string
    ends_at: string
    total_minutes: number
    /** Belum dikirim backend; batas Batal daftar (WC-10) jika tersedia. */
    registration_closes_at?: string | null
  }
  attempt: { id: number; status: string } | null
  can_start: boolean
  start_block_reason: StartBlockReason
  results_open_at: string
  /** Terisi hanya setelah rapor terbit (RB-09). */
  result_id: number | null
  /** Belum dikirim backend; ringkasan skor tampil jika tersedia. */
  total_score?: number | null
  rank?: number | null
  participant_count?: number | null
}

/** GET /my-registrations/{id}: instruksi sebelum mulai (WC-13). */
export interface RegistrationDetail extends MyRegistration {
  subjects: {
    subject_id: number
    name: string
    duration_minutes: number
    question_count: number
    sort_order: number
  }[]
  rules: string[]
}
