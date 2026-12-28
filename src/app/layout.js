import "./globals.css";
import GoogleAnalytics from "./components/GoogleAnalytics";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export const metadata = {
  title: {
    default: "StreamVault — Modern Video Streaming",
    template: "%s | StreamVault",
  },
  description:
    "Responsive video streaming platform with a feature-rich player, keyboard shortcuts, watch history, bookmarks, and fast search.",
};

export const viewport = {
  themeColor: "#09090d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen flex-col bg-[#09090d] text-[#f4f4f8] antialiased">
        <GoogleAnalytics />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
