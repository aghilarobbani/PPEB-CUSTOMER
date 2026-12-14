import type { ReactNode } from 'react'
import Button from './Button'
import Modal from './Modal'

// Dialog konfirmasi (Batal / aksi). Fokus awal di Batal agar Enter tidak langsung menjalankan aksi.

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  confirmVariant?: 'primary' | 'danger'
  /** Selama true, tombol dinonaktifkan dan dialog tidak bisa ditutup. */
  isPending?: boolean
  /** Pesan error aksi (mis. dari backend), tampil di bawah deskripsi. */
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  confirmVariant = 'primary',
  isPending = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      dismissible={!isPending}
      title={title}
      description={
        description || error ? (
          <>
            {description}
            {error ? (
              <p role="alert" className="mt-4 rounded-lg border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-danger">
                {error}
              </p>
            ) : null}
          </>
        ) : undefined
      }
      actions={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={isPending} autoFocus>
            {cancelLabel}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} disabled={isPending} className="font-semibold">
            {isPending ? 'Memproses…' : confirmLabel}
          </Button>
        </>
      }
    />
  )
}
