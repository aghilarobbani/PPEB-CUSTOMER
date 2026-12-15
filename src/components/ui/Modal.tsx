import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'

// Kerangka modal berbasis <dialog> bawaan browser: fokus terkunci di dalam modal, latar tidak bisa diklik,
// Esc dan klik di area gelap memanggil onClose (kecuali `dismissible` false).

export type ModalIconTone = 'success' | 'warning' | 'danger' | 'primary'

const ICON_TONE: Record<ModalIconTone, string> = {
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/20 text-warning',
  danger: 'bg-danger/10 text-danger',
  primary: 'bg-primary/10 text-primary',
}

export interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  icon?: ReactNode
  iconTone?: ModalIconTone
  /** Tombol di kanan bawah. */
  actions: ReactNode
  dismissible?: boolean
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  iconTone = 'primary',
  actions,
  dismissible = true,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const requestClose = () => {
    if (dismissible) onClose()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault() // tutup lewat state, bukan langsung oleh browser
        requestClose()
      }}
      onClick={(event) => {
        // Klik pada area gelap: target-nya elemen <dialog> itu sendiri, bukan isi kartu.
        if (event.target === ref.current) requestClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-text shadow-xl backdrop:bg-text/70"
    >
      <div className="p-6">
        {icon ? (
          <div className={`mb-5 flex size-14 items-center justify-center rounded-full ${ICON_TONE[iconTone]}`}>{icon}</div>
        ) : null}
        <h2 id={titleId} className="text-xl font-bold">
          {title}
        </h2>
        {description ? <div className="mt-3 text-sm leading-relaxed text-muted">{description}</div> : null}
        <div className="mt-6 flex flex-wrap justify-end gap-3">{actions}</div>
      </div>
    </dialog>
  )
}
