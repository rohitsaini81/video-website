import Link from "next/link";
import {
  FiPlay,
  FiMonitor,
  FiZap,
  FiBookmark,
  FiSearch,
  FiShield,
  FiMail,
} from "react-icons/fi";

export const metadata = {
  title: "About",
  description: "Learn more about StreamVault, features, and disclaimer.",
};

const FEATURES = [
  {
    icon: FiPlay,
    title: "Enhanced Video Player",
    desc: "Custom HTML5 & HLS player with playback speed, quality selection, Picture-in-Picture, theater mode, loop, and smooth scrubbing.",
  },
  {
    icon: FiZap,
    title: "Keyboard & Touch Gestures",
    desc: "Use Space/K, J/L, arrows, M, F, T, P, and double-tap on mobile to seek quickly without touching menus.",
  },
  {
    icon: FiBookmark,
    title: "Bookmarks & Resume",
    desc: "Save favorite videos and automatically pick up right where you left off using local browser storage.",
  },
  {
    icon: FiMonitor,
    title: "Responsive Design",
    desc: "Built to look sharp and feel fast across phones, tablets, laptops, and large widescreen monitors.",
  },
  {
    icon: FiSearch,
    title: "Fast Search & Categories",
    desc: "Search titles, descriptions, and tags, or filter and sort the video grid directly on the home feed.",
  },
  {
    icon: FiShield,
    title: "Privacy-First Local Library",
    desc: "Watch history, player preferences, and saved videos remain stored privately on your own device.",
  },
];

export default function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <section className="rounded-3xl border border-white/10 bg-gradient-to-br from-[#191224] via-[#12121b] to-[#1a0f1a] p-6 sm:p-10 text-center">
        <h1 className="text-3xl sm:text-4xl font-bold text-white">
          About <span className="text-pink-500">StreamVault</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-gray-300 leading-relaxed">
          StreamVault is a fast, responsive web video streaming interface focused on smooth playback, clean visual hierarchy, and a thoughtful viewer experience on every device.
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold text-white">Key Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-white/[0.08] bg-[#12121a] p-5 transition hover:border-pink-500/30"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-500/15 text-pink-400">
                  <Icon size={20} />
                </div>
                <h3 className="mt-3 text-base font-semibold text-white">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-gray-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] p-6">
          <h2 className="text-lg font-semibold text-white">Disclaimer</h2>
          <p className="mt-2 text-sm text-gray-400 leading-relaxed">
            All content displayed on this website is provided by third-party sources. By using this site, you agree to our terms of service and privacy policy.
          </p>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#12121a] p-6">
          <h2 className="text-lg font-semibold text-white">Contact</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-300">
            <FiMail size={16} className="text-pink-400 shrink-0" />
            <a
              href="mailto:jw2055422@gmail.com"
              className="hover:text-pink-400 transition"
            >
              jw2055422@gmail.com
            </a>
          </p>
          <div className="mt-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 transition"
            >
              Browse Videos
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
