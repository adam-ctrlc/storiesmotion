import { Geist } from "next/font/google";
import "@/app/globals.css";
import { SITE } from "@/config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata = {
  title: SITE.name,
  description: `Stream movies and shows on ${SITE.name}.`,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>{children}</body>
    </html>
  );
}
