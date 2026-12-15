import type { ReactNode } from 'react'

// Banner status satu baris (titik warna + teks + aksi opsional). Di mobile aksi turun ke bawah teks.
export default function Notice({
  tone,
  action,
  className = '',
  children,
}: {
  tone: 'warning' | 'success'
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  const bg = tone === 'warning' ? 'bg-warning/15' : 'bg-success/10'
  const dot = tone === 'warning' ? 'bg-warning' : 'bg-success'
  return (
    <div
      role="status"
      className={`flex flex-col gap-3 rounded-xl px-5 py-4 text-sm text-text sm:flex-row sm:items-center ${bg} ${className}`.trim()}
    >
      <div className="flex flex-1 items-center gap-3">
        <span className={`size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
        <p>{children}</p>
      </div>
      {action}
    </div>
  )
}

/** Tombol aksi di dalam Notice (mis. "Lengkapi profil"). */
export const noticeActionClass =
  'inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90'
