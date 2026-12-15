import { useOutletContext } from 'react-router'
import type { ReportSummary } from '../../types/report'

// Data rapor yang dimuat ReportLayout dan dipakai tiap tab.

export interface ReportOutletContext {
  report: ReportSummary
  /** Nama panggilan anak untuk teks seperti "Skor Bima". */
  childName: string
}

export function useReportContext() {
  return useOutletContext<ReportOutletContext>()
}
