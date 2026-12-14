// Kompetensi kisi-kisi TKA SD dan kategori skornya (PRD 5.6 a & c).

export const COMPETENCIES = [
  { code: 'M1', name: 'Bilangan rasional' },
  { code: 'M2', name: 'Objek geometri' },
  { code: 'M3', name: 'Pengukuran' },
  { code: 'M4', name: 'Penyajian dan penggunaan data' },
  { code: 'B1', name: 'Pemahaman tekstual' },
  { code: 'B2', name: 'Pemahaman inferensial' },
  { code: 'B3', name: 'Evaluasi dan apresiasi' },
] as const

export type CompetencyCode = (typeof COMPETENCIES)[number]['code']

export interface CompetencyBand {
  label: 'Unggul' | 'Baik' | 'Berkembang' | 'Perlu penguatan'
  /** Kelas warna batang skor. */
  barClass: string
}

/**
 * Ambang usulan PRD: Unggul ≥ 85, Baik ≥ 70, Berkembang ≥ 50, Perlu penguatan < 50.
 * Di rapor sungguhan kategori datang dari backend (versi basis aturan); fungsi ini untuk tampilan contoh.
 */
export function bandOf(score: number): CompetencyBand {
  if (score >= 85) return { label: 'Unggul', barClass: 'bg-success' }
  if (score >= 70) return { label: 'Baik', barClass: 'bg-primary' }
  if (score >= 50) return { label: 'Berkembang', barClass: 'bg-warning' }
  return { label: 'Perlu penguatan', barClass: 'bg-danger' }
}
