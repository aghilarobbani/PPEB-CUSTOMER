import type { ReactNode } from 'react'

const SIZE_CLASSES = {
  sm: 'max-w-sm', // masuk, lupa dan atur ulang password
  md: 'max-w-[26rem]', // daftar akun (isian lebih banyak)
}

const ICON_TONE_CLASSES = {
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
}

// Kartu di tengah halaman untuk semua halaman auth (masuk, daftar, lupa dan atur ulang password).
// Dengan `icon`, isi kartu dibuat rata tengah (dipakai untuk layar status, mis. "Cek email kamu").
export default function AuthCard({
  title,
  description,
  icon,
  iconTone = 'primary',
  size = 'sm',
  children,
}: {
  title: string
  description?: ReactNode
  icon?: ReactNode
  iconTone?: keyof typeof ICON_TONE_CLASSES
  size?: keyof typeof SIZE_CLASSES
  children: ReactNode
}) {
  return (
    <div className="flex justify-center px-4 pt-10 pb-16 sm:pt-16">
      <section
        className={`w-full ${SIZE_CLASSES[size]} rounded-xl border bg-white p-6 shadow-lg shadow-text/5 sm:p-9 ${icon ? 'text-center' : ''}`}
      >
        {icon ? (
          <div className={`mx-auto mb-5 flex size-14 items-center justify-center rounded-full ${ICON_TONE_CLASSES[iconTone]}`}>
            {icon}
          </div>
        ) : null}
        <h1 className={`font-bold text-text ${icon ? 'text-2xl' : 'text-3xl'}`}>{title}</h1>
        {description ? <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p> : null}
        <div className="mt-5">{children}</div>
      </section>
    </div>
  )
}
