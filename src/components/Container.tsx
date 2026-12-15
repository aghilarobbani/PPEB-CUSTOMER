import type { ReactNode } from 'react'

/** Lebar konten standar Web Customer; sejajar dengan isi Header. */
export default function Container({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`.trim()}>{children}</div>
}
