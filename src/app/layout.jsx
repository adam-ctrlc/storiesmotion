import { preconnect } from "react-dom";
import { Figtree } from "next/font/google";
import "@/app/globals.css";
import { SITE } from "@/config";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin", "latin-ext"],
});

export const metadata = {
  title: SITE.name,
  description: `Stream movies and shows on ${SITE.name}.`,
};

export default function RootLayout({ children }) {
  // Artwork is the largest thing on every page, so its host is contacted first.
  preconnect("https://image.tmdb.org");

  return (
    <html lang="en">
      <body className={`${figtree.variable} antialiased`}>{children}</body>
    </html>
  );
}
