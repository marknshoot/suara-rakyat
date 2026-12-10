import Link from "next/link";
import Analyzer from "@/components/Analyzer";

export default function Home() {
  return (
    <main className="px-5 py-12 sm:px-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <p className="kicker text-merah">Suara Rakyat</p>
        <h1 className="display mt-3 text-5xl sm:text-6xl">Baca nada satu ulasan.</h1>
        <p className="mt-4 max-w-2xl text-lg text-aspal-2">
          Tempel satu ulasan dari Google Play, lalu lihat nada yang dibaca model beserta kata yang paling menentukan.
        </p>
        <p className="mt-4 text-sm text-abu">
          Punya banyak ulasan? Pakai{" "}
          <Link href="/massal" className="font-semibold underline decoration-merah underline-offset-2">
            cek massal
          </Link>
          .
        </p>
        <div className="mt-10">
          <Analyzer />
        </div>
      </div>
    </main>
  );
}
