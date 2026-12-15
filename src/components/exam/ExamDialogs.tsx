import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import Modal from '../ui/Modal'

// Dialog Ruang Try Out: konfirmasi kumpulkan mapel (WC-18) dan waktu habis (WC-16).

function joinNumbers(numbers: number[]): string {
  const MAX = 10
  const shown = numbers.slice(0, MAX).join(', ')
  return numbers.length > MAX ? `${shown}, dan ${numbers.length - MAX} lainnya` : shown
}

function Stat({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className={`rounded-xl px-3 py-3 text-center ${className}`}>
      <p className="text-2xl font-bold">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  )
}

export function SubmitSectionDialog({
  open,
  subjectName,
  nextSubjectName,
  answered,
  doubtful,
  emptyNumbers,
  isPending,
  error,
  onConfirm,
  onCancel,
}: {
  open: boolean
  subjectName: string
  /** null jika ini mapel terakhir. */
  nextSubjectName: string | null
  answered: number
  doubtful: number
  emptyNumbers: number[]
  isPending: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}) {
  const parts: string[] = []
  if (emptyNumbers.length > 0) {
    parts.push(`${emptyNumbers.length} soal belum dijawab (nomor ${joinNumbers(emptyNumbers)})`)
  }
  if (doubtful > 0) parts.push(`${doubtful} soal ditandai ragu-ragu`)
  const summary = parts.length > 0 ? `Masih ada ${parts.join(' dan ')}. ` : 'Semua soal sudah dijawab. '
  const after = nextSubjectName
    ? `Setelah dikumpulkan, jawaban ${subjectName} tidak bisa diubah dan kamu lanjut ke ${nextSubjectName}.`
    : `Setelah dikumpulkan, jawaban ${subjectName} tidak bisa diubah dan try out selesai.`

  return (
    <ConfirmDialog
      open={open}
      title={`Kumpulkan ${subjectName}?`}
      description={
        <>
          <p>
            {summary}
            {after}
          </p>
          <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
            <Stat label="Dijawab" value={answered} className="bg-primary/10 text-primary" />
            <Stat label="Ragu-ragu" value={doubtful} className="bg-warning/15 text-text" />
            <Stat label="Belum dijawab" value={emptyNumbers.length} className="bg-danger/10 text-danger" />
          </div>
        </>
      }
      cancelLabel="Kembali periksa"
      confirmLabel={isPending ? 'Mengumpulkan…' : 'Ya, kumpulkan'}
      isPending={isPending}
      error={error}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )
}

export function TimeUpDialog({
  open,
  subjectName,
  isPending,
  onContinue,
}: {
  open: boolean
  subjectName: string
  isPending: boolean
  onContinue: () => void
}) {
  return (
    <Modal
      open={open}
      onClose={() => {}}
      dismissible={false}
      icon={<span className="text-2xl font-bold">!</span>}
      iconTone="warning"
      title="Waktu habis"
      description={`Waktu ${subjectName} sudah habis. Semua jawaban yang tersimpan sudah otomatis dikumpulkan.`}
      actions={
        <Button onClick={onContinue} disabled={isPending} autoFocus>
          {isPending ? 'Memuat…' : 'Lanjut'}
        </Button>
      }
    />
  )
}
