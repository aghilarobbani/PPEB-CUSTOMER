// Bentuk data Ruang Try Out dari ExamService@state (WC-13 s.d. WC-19).
// Kunci jawaban dan pembahasan tidak pernah ada di sini (NF-06).

export interface ExamSection {
  subject_id: number
  subject_code: string
  subject_name: string
  sort_order: number
  duration_minutes: number
  state: 'not_started' | 'active' | 'submitted'
  started_at: string | null
  /** Batas waktu mapel dari server (WC-16). */
  deadline_at: string | null
  submitted_at: string | null
  auto_submitted: boolean
  question_count: number
  answered_count: number
  doubtful_count: number
}

export interface ExamOption {
  id: number
  /** A, B, C… mengikuti urutan acak peserta. */
  label: string
  body: string
  image_url: string | null
}

export interface ExamQuestion {
  question_id: number
  number: number
  stem: string
  stem_image_url: string | null
  passage: { id: number; title: string | null; body: string; image_url: string | null } | null
  options: ExamOption[]
  selected_option_id: number | null
  is_doubtful: boolean
}

export interface ExamState {
  server_now: string
  attempt: {
    id: number
    status: 'in_progress' | 'submitted' | 'auto_submitted'
    started_at: string | null
    finished_at: string | null
  }
  schedule: { id: number; name: string; type: 'tryout' | 'remedial'; ends_at: string; results_open_at: string }
  sections: ExamSection[]
  active_subject_id: number | null
  next_subject_id: number | null
  /** Hanya soal mapel yang sedang dikerjakan. */
  questions: ExamQuestion[]
}

export interface SubmitSectionResult {
  attempt_status: ExamState['attempt']['status']
  finished: boolean
  next_subject_id: number | null
  results_open_at: string
  server_now: string
}
