import { useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { api } from '../lib/api'

// Cek perangkat sebelum ujian (WC-13, NF-07): koneksi, browser, ukuran layar.
// Hasilnya hanya peringatan; aksesnya tetap ditentukan backend.

export type CheckState = 'ok' | 'warning' | 'fail' | 'checking'

export interface CheckResult {
  state: CheckState
  value: string
}

/** Lebar minimal ruang ujian (layout soal + panel nomor). */
export const MIN_EXAM_WIDTH = 1024
const SLOW_LATENCY_MS = 1000

function subscribeResize(callback: () => void) {
  window.addEventListener('resize', callback)
  return () => window.removeEventListener('resize', callback)
}
const getViewport = () => `${window.innerWidth}x${window.innerHeight}`

/** NF-07: Chrome, Edge, Firefox terbaru. */
export function detectBrowser(userAgent = navigator.userAgent): { name: string; version: number | null; supported: boolean } {
  const match = (pattern: RegExp) => {
    const m = userAgent.match(pattern)
    return m ? Number(m[1]) : null
  }
  // Urutan penting: UA Edge juga memuat "Chrome", UA Chrome memuat "Safari".
  const edge = match(/Edg\/(\d+)/)
  if (edge !== null) return { name: 'Edge', version: edge, supported: true }
  const firefox = match(/Firefox\/(\d+)/)
  if (firefox !== null) return { name: 'Firefox', version: firefox, supported: true }
  const chrome = match(/Chrome\/(\d+)/)
  if (chrome !== null && !/OPR\//.test(userAgent)) return { name: 'Chrome', version: chrome, supported: true }
  if (/Safari\//.test(userAgent)) return { name: 'Safari', version: match(/Version\/(\d+)/), supported: false }
  return { name: 'Browser lain', version: null, supported: false }
}

export function useDeviceCheck() {
  const latency = useQuery({
    queryKey: ['device-check', 'latency'],
    queryFn: async () => {
      const started = performance.now()
      await api.get('/me')
      return Math.round(performance.now() - started)
    },
    retry: false,
    staleTime: 0,
    gcTime: 0,
  })

  const [width, height] = useSyncExternalStore(subscribeResize, getViewport, () => '0x0').split('x').map(Number)
  const browser = detectBrowser()

  const connection: CheckResult = latency.isPending
    ? { state: 'checking', value: 'Memeriksa…' }
    : latency.isError
      ? { state: 'fail', value: 'Tidak terhubung ke server' }
      : latency.data > SLOW_LATENCY_MS
        ? { state: 'warning', value: `Lambat (latensi ${latency.data} ms)` }
        : { state: 'ok', value: `Stabil (latensi ${latency.data} ms)` }

  const browserCheck: CheckResult = {
    state: browser.supported ? 'ok' : 'warning',
    value: `${browser.name}${browser.version ? ` ${browser.version}` : ''} · ${
      browser.supported ? 'didukung' : 'disarankan Chrome, Edge, atau Firefox'
    }`,
  }

  const screen: CheckResult = {
    state: width >= MIN_EXAM_WIDTH ? 'ok' : 'warning',
    value: `${width} × ${height} · minimal ${MIN_EXAM_WIDTH} px`,
  }

  return {
    connection,
    browser: browserCheck,
    screen,
    latencyMs: latency.data ?? null,
    browserInfo: browser,
    viewport: { width, height },
    recheck: () => void latency.refetch(),
  }
}
