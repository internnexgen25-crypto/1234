import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Shiv Katha Sangrah | Lord Shiva Kathas & Peaceful Aunty Narration",
  description:
    "Listen to all 20 sacred Kathas of Lord Shiva in 6 languages narrated in a peaceful Aunty voice. Kathas 1–5 free; unlock all 20 permanently for ₹11.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-kailash-950 text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-100">
        <AppProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
