// GET /reports (WC-24): semua try out dan remedial yang pernah diikuti anak.

export interface ReportListItem {
  registration_id: number
  status: 'finished' | 'absent' | 'in_progress'
  schedule: {
    id: number
    type: 'tryout' | 'remedial'
    is_remedial: boolean
    name: string
    starts_at: string
    ends_at: string
  }
  /** Rapor terbit setelah jadwal berakhir (RB-09). */
  results_published: boolean
  results_open_at: string
  /** Hanya ada setelah rapor terbit dan nilai sudah dihitung. */
  result: {
    id: number
    total_score: number | string
    rank: number | null
    participant_count: number | null
  } | null
}

export interface ReportSubjectScore {
  subject_id: number
  name: string | null
  score: number | null
  correct_count: number
  wrong_count: number
  blank_count: number
  duration_seconds: number | null
}

/** GET /reports/{result} (WC-20, WC-23): ringkasan rapor. */
export interface ReportSummary {
  id: number
  schedule: {
    id: number
    type: 'tryout' | 'remedial'
    name: string
    starts_at: string
    /** Belum dikirim backend; jika ada dipakai untuk "terbit pukul …" (RB-09). */
    ends_at?: string
  }
  /** Skala 0–100. */
  total_score: number | null
  correct_count: number
  wrong_count: number
  blank_count: number
  duration_seconds: number | null
  rank: number | null
  participant_count: number | null
  subjects: ReportSubjectScore[]
  calculated_at: string | null
  // --- Usulan tambahan backend (belum ada); kartu/teks terkait disembunyikan jika kosong. ---
  /** Rata-rata skor peserta jadwal yang sama. */
  average_score?: number | null
  /** Skor tertinggi di jadwal yang sama (tanpa nama). */
  top_score?: number | null
  /** Total durasi semua mapel, mis. 90. */
  total_duration_minutes?: number | null
}

export type BandCode = 'unggul' | 'baik' | 'berkembang' | 'perlu_penguatan'

export interface AnalysisCompetencyRef {
  competency_id: number
  competency_code: string
  competency_name: string
  score: number
  band_code: BandCode | null
  /** true jika tidak ada kompetensi ≥ 70: ditampilkan sebagai "kekuatan relatif" (PRD 5.6c). */
  relative?: boolean
}

export interface AnalysisCompetency {
  competency_id: number
  code: string | null
  name: string | null
  score: number | null
  band_code: BandCode | null
  band_label: string | null
  band_meaning: string | null
  question_count: number
  correct_count: number
  /** Soal terlalu sedikit: "Belum cukup data". */
  insufficient_data: boolean
}

/** GET /reports/{result}/analysis (WC-22, PRD 5.6). */
export interface ReportAnalysis {
  result_id: number
  disclaimer: string
  rule_version: string | number | null
  nearest_profile: {
    code: string
    name: string
    distance: number | null
    /** Teks bebas dari tutor; tiap baris dianggap satu saran. */
    practice_suggestion: string | null
  } | null
  strengths: AnalysisCompetencyRef[]
  weaknesses: AnalysisCompetencyRef[]
  narrative: string | null
  competencies: AnalysisCompetency[]
  /** Usulan tambahan backend (belum ada): ambang kategori versi aturan ini, untuk catatan kaki. */
  bands?: { code: BandCode; label: string; min_score: number }[]
}

export type ReviewState = 'benar' | 'salah' | 'kosong'

/** GET /reports/{result}/answers (WC-21): grid nomor per mapel. */
export interface ReviewSubject {
  subject_id: number
  name: string | null
  questions: { number: number; question_id: number; state: ReviewState }[]
}

/** GET /reports/{result}/answers/{question} (WC-21): jawaban anak, kunci, dan pembahasan. */
export interface ReviewQuestion {
  question_id: number
  subject_id: number
  number: number
  stem: string
  stem_image_url: string | null
  passage: { title: string | null; body: string; image_url: string | null } | null
  options: {
    id: number
    label: string
    body: string
    image_url: string | null
    is_correct: boolean
    is_selected: boolean
  }[]
  selected_option_id: number | null
  correct_option_id: number | null
  state: ReviewState
  explanation: string | null
  /** Usulan tambahan backend (belum ada): kompetensi soal, mis. { code: 'M2', name: 'Objek geometri' }. */
  competency?: { code: string; name: string } | null
}
