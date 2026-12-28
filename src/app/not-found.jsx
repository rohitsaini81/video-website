import Link from "next/link";
import { FiHome, FiFilm } from "react-icons/fi";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-pink-500/15 text-pink-400 mb-5">
        <FiFilm size={32} />
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-pink-400">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold text-white">Page not found</h1>
      <p className="mt-2 text-sm text-gray-400">
        The video or page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:from-pink-500 hover:to-rose-400 transition"
        >
          <FiHome size={16} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
