import {
  CtaBanner,
  Faq,
  Hero,
  HowItWorks,
  ReportFeatures,
  Stats,
  UpcomingSchedules,
} from '../../components/landing/LandingSections'

// Beranda untuk tamu (belum login).
export default function LandingPage() {
  return (
    <>
      <Hero />
      <Stats />
      <HowItWorks />
      <UpcomingSchedules />
      <ReportFeatures />
      <Faq />
      <CtaBanner />
    </>
  )
}
