import Link from "next/link";
import { FiPlay } from "react-icons/fi";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-white/10 bg-[#0b0b10]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-500 to-rose-600 text-white">
                <FiPlay size={15} className="ml-0.5 fill-current" />
              </span>
              <span className="text-base font-bold text-white">
                Stream<span className="text-pink-500">Vault</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm text-gray-400 leading-relaxed">
              Fast, responsive video streaming with keyboard shortcuts, resume playback, bookmarks, and adaptive quality support.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Browse
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>
                <Link href="/" className="hover:text-pink-400 transition">
                  All Videos
                </Link>
              </li>
              <li>
                <Link href="/category/new" className="hover:text-pink-400 transition">
                  New Releases
                </Link>
              </li>
              <li>
                <Link href="/library" className="hover:text-pink-400 transition">
                  Saved &amp; Watch History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Info
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-gray-300">
              <li>
                <Link href="/about" className="hover:text-pink-400 transition">
                  About &amp; Disclaimer
                </Link>
              </li>
              <li className="text-gray-500 text-xs pt-2">
                Tip: Press <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-gray-300">?</kbd> while watching for player keyboard shortcuts.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <p>© {year} StreamVault. All rights reserved.</p>
          <p>Responsive Video Streaming Experience</p>
        </div>
      </div>
    </footer>
  );
}
