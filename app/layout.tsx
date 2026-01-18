import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dolap Satış Takip",
  description: "İkinci el satış ve stok takip uygulaması",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
          <Navbar />
          <main className="flex-1 p-4 md:p-8 overflow-y-auto mb-16 md:mb-0">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
