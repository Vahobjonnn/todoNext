import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ru"
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="flex flex-col">
        <div className="flex gap-4 p-4 bg-gray-200 text-2xl text-black">
          <Link href="/">Home</Link>
          <Link href="/todos">Todos</Link>
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
