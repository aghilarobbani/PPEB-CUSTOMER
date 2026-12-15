import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import { usePublicSchedules } from '../../hooks/usePublicSchedules'
import { useSchedules } from '../../hooks/useSchedules'
import Container from '../Container'
import ScheduleCard from '../schedule/ScheduleCard'
import SampleReportCard from './SampleReportCard'

// Bagian-bagian beranda tamu. Id section dipakai tautan header (#cara-kerja, #jadwal, #rapor, #faq).

const primaryButton =
  'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90'
const secondaryButton =
  'inline-flex items-center justify-center rounded-lg border bg-white px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-canvas'

function Section({
  id,
  tone = 'white',
  children,
}: {
  id?: string
  tone?: 'white' | 'canvas'
  children: ReactNode
}) {
  return (
    // scroll-mt: judul section tidak tertutup header sticky saat dibuka lewat #anchor.
    <section id={id} className={`scroll-mt-16 py-14 sm:py-16 ${tone === 'white' ? 'bg-white' : 'bg-canvas'}`}>
      <Container>{children}</Container>
    </section>
  )
}

function SectionHeading({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-text sm:text-3xl">{title}</h2>
      {description ? <p className="mt-2 text-sm text-muted sm:text-base">{description}</p> : null}
    </div>
  )
}

function CheckIcon({ className = 'size-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.5" className={className} aria-hidden="true">
      <path d="M5 10.5l3.5 3.5L15 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Hero() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="max-w-xl">
          <span className="inline-flex rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
            Gratis selama masa uji coba
          </span>
          <h1 className="mt-4 text-4xl leading-tight font-bold text-text sm:text-5xl sm:leading-tight">
            Latihan TKA SD kelas 6 dengan try out terjadwal dan rapor yang mudah dipahami
          </h1>
          <p className="mt-5 leading-relaxed text-muted">
            Anak mengerjakan 50 soal Matematika dan Bahasa Indonesia sesuai kisi-kisi TKA. Setelah jadwal selesai, orang
            tua menerima skor, peringkat, pembahasan per nomor, dan analisis 7 kompetensi.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/jadwal" className={primaryButton}>
              Lihat jadwal try out
            </Link>
            <Link to="/#cara-kerja" className={secondaryButton}>
              Cara kerja
            </Link>
          </div>
          <p className="mt-6 text-xs text-muted">
            Maks. 30 peserta per jadwal · Timer dihitung server · Jawaban tersimpan otomatis
          </p>
        </div>
        <div className="flex justify-center lg:justify-end">
          <SampleReportCard />
        </div>
      </Container>
    </section>
  )
}

const STATS = [
  { value: '2 mata pelajaran', label: 'Matematika dan Bahasa Indonesia' },
  { value: '50 soal', label: 'Pilihan ganda, satu jawaban benar' },
  { value: '30 kursi', label: 'Per jadwal, daftar sekali klik' },
  { value: '7 kompetensi', label: 'Dianalisis otomatis di rapor' },
]

export function Stats() {
  return (
    <section className="bg-canvas py-8">
      <Container>
        <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.value}>
              <dt className="text-xl font-semibold text-text">{stat.value}</dt>
              <dd className="mt-1 text-xs text-muted">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}

const STEPS = [
  { title: 'Daftar akun', body: 'Orang tua mendaftar dengan email dan nomor WhatsApp.' },
  { title: 'Lengkapi profil', body: 'Isi data orang tua dan anak di halaman Profil.' },
  { title: 'Pilih jadwal', body: 'Klik Daftar pada jadwal yang dibuka. Langsung terdaftar.' },
  { title: 'Kerjakan & terima rapor', body: 'Anak mengerjakan sesuai jam. Rapor terbuka setelah jadwal berakhir.' },
]

export function HowItWorks() {
  return (
    <Section id="cara-kerja">
      <SectionHeading title="Cara kerja" description="Empat langkah dari daftar sampai rapor." />
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, index) => (
          <li key={step.title} className="rounded-xl border bg-white p-5">
            <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
              {index + 1}
            </span>
            <h3 className="mt-4 font-semibold text-text">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

const UPCOMING_LIMIT = 3

/** Tamu: endpoint publik (usulan). Sudah login: GET /schedules, termasuk status pendaftaran anak. */
function useUpcomingSchedules(isLoggedIn: boolean) {
  const publicQuery = usePublicSchedules(UPCOMING_LIMIT, { enabled: !isLoggedIn })
  const customerQuery = useSchedules(undefined, { enabled: isLoggedIn })
  const query = isLoggedIn ? customerQuery : publicQuery
  const schedules = isLoggedIn ? customerQuery.data?.data : publicQuery.data
  return { schedules: (schedules ?? []).slice(0, UPCOMING_LIMIT), isPending: query.isPending, isError: query.isError }
}

export function UpcomingSchedules() {
  const { isLoggedIn } = useAuth()
  const { schedules, isPending, isError } = useUpcomingSchedules(isLoggedIn)

  return (
    <Section id="jadwal" tone="canvas">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading title="Jadwal terdekat" description="Semua try out gratis selama masa uji coba." />
        <Link to="/jadwal" className={`${secondaryButton} py-2`}>
          Lihat semua jadwal
        </Link>
      </div>

      <div className="mt-8">
        {isPending ? (
          <div className="grid gap-5 md:grid-cols-3" aria-busy="true" aria-label="Memuat jadwal">
            {[0, 1, 2].map((key) => (
              <div key={key} className="h-72 animate-pulse rounded-xl border bg-white" />
            ))}
          </div>
        ) : isError || schedules.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white px-6 py-10 text-center">
            <p className="font-semibold text-text">Jadwal try out berikutnya segera diumumkan</p>
            {isLoggedIn ? (
              <>
                <p className="mt-1 text-sm text-muted">
                  Sambil menunggu, pastikan data orang tua dan anak di Profil sudah lengkap.
                </p>
                <Link to="/profil" className={`${secondaryButton} mt-5`}>
                  Buka Profil
                </Link>
              </>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted">Daftar akun sekarang agar siap mendaftar begitu jadwal dibuka.</p>
                <Link to="/daftar" className={`${primaryButton} mt-5`}>
                  Daftar gratis
                </Link>
              </>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {schedules.map((schedule) => (
              <ScheduleCard key={schedule.id} schedule={schedule} />
            ))}
          </div>
        )}
      </div>
    </Section>
  )
}

const REPORT_FEATURES = [
  {
    title: 'Skor dan peringkat',
    body: 'Skor total, skor per mata pelajaran, dan peringkat di antara peserta jadwal yang sama.',
  },
  {
    title: 'Detail per nomor',
    body: 'Nomor hijau benar, merah salah, abu-abu kosong. Klik nomor untuk melihat jawaban, kunci, dan pembahasan.',
  },
  {
    title: 'Analisis 7 kompetensi',
    body: 'Sistem aturan menghitung skor per kompetensi kisi-kisi TKA dan memberi saran latihan.',
  },
]

export function ReportFeatures() {
  return (
    <Section id="rapor">
      <SectionHeading title="Rapor yang menjelaskan, bukan sekadar angka" />
      <ul className="mt-6 flex max-w-md flex-col gap-5">
        {REPORT_FEATURES.map((feature) => (
          <li key={feature.title} className="flex gap-3">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckIcon />
            </span>
            <div>
              <h3 className="font-semibold text-text">{feature.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{feature.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

const FAQS = [
  {
    q: 'Apakah benar gratis?',
    a: 'Ya. Selama masa uji coba semua try out gratis. Pembayaran baru berlaku di fase berikutnya.',
  },
  { q: 'Berapa anak per akun?', a: 'Satu akun orang tua untuk satu anak.' },
  { q: 'Kapan rapor bisa dilihat?', a: 'Setelah jadwal try out berakhir, bersamaan dengan peringkat dan pembahasan.' },
  {
    q: 'Bagaimana jika koneksi putus?',
    a: 'Jawaban tersimpan otomatis. Masuk lagi dan lanjutkan dengan sisa waktu yang dihitung server.',
  },
  {
    q: 'Apa itu remedial?',
    a: 'Try out ulang untuk anak dengan skor di bawah batas minimal atau yang tidak hadir. 50% soalnya baru.',
  },
  { q: 'Apakah analisisnya pakai AI?', a: 'Tidak. Analisis memakai rumus dan aturan tetap berdasarkan kisi-kisi TKA SD.' },
]

export function Faq() {
  return (
    <Section id="faq" tone="canvas">
      <SectionHeading title="Pertanyaan yang sering ditanyakan" />
      <dl className="mt-8 grid gap-4 md:grid-cols-2">
        {FAQS.map((item) => (
          <div key={item.q} className="rounded-xl border bg-white p-5">
            <dt className="font-semibold text-text">{item.q}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted">{item.a}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

export function CtaBanner() {
  return (
    <section className="bg-primary py-14 text-center text-white">
      <Container>
        <h2 className="text-2xl font-bold sm:text-3xl">Mulai latihan TKA hari ini</h2>
        <p className="mt-2 text-sm text-white/85 sm:text-base">Pilih jadwal, kerjakan sesuai jam, dan lihat rapornya.</p>
        <Link
          to="/jadwal"
          className="mt-6 inline-flex rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-white/90"
        >
          Lihat jadwal try out
        </Link>
      </Container>
    </section>
  )
}
