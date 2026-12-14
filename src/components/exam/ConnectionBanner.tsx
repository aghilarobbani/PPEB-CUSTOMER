// Banner koneksi terputus (WC-17): jawaban diantrikan, timer tetap dihitung server (WC-16).
export default function ConnectionBanner() {
  return (
    <div role="alert" className="bg-danger/10">
      <div className="mx-auto flex max-w-[100rem] items-start gap-3 px-4 py-3 text-sm text-danger sm:items-center sm:px-8">
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-danger sm:mt-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">Koneksi terputus.</span> Jawaban terakhir akan disimpan begitu tersambung
          kembali. Timer tetap berjalan di server.
        </p>
      </div>
    </div>
  )
}
