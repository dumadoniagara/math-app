import Link from 'next/link';

/**
 * Landing page
 *
 * This page presents a simple menu allowing users to choose which type of
 * arithmetic exercise they would like to practice. Each option links to a
 * dedicated training page. The UI is responsive thanks to Tailwind CSS
 * utility classes.
 */
export default function Home() {
  const exercises = [
    { type: 'multiplication', label: 'Perkalian (1–10)' },
    { type: 'addition-subtraction', label: 'Penjumlahan & Pengurangan' },
    { type: 'exponent', label: 'Pangkat Sederhana' },
    { type: 'root', label: 'Akar Sederhana' },
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 space-y-8">
      <h1 className="text-3xl font-bold text-blue-600">Latihan Matematika</h1>
      <p className="text-lg text-center max-w-lg">
        Pilih jenis latihan di bawah ini untuk mulai berlatih. Setiap sesi
        latihan akan menampilkan soal acak sesuai pilihan Anda.
      </p>
      <div className="w-full max-w-md flex flex-col space-y-4">
        {exercises.map(({ type, label }) => (
          <Link key={type} href={`/train/${type}`} passHref>
            <button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-4 rounded-md shadow-md transition-colors">
              {label}
            </button>
          </Link>
        ))}
      </div>
    </div>
  );
}