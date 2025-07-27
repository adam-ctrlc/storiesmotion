import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import RequestsProvider from "./RequestsProvider";
import Modal from "@/components/Modal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Stories in Motion",
  description: "Stories in Motion",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <RequestsProvider>
          {children}
          <Modal />
        </RequestsProvider>
      </body>
    </html>
  );
}
