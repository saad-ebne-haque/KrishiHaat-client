
import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: {
    default: "KrishiHaat | Fresh Harvest, Direct from Farmers",
    template: "%s | KrishiHaat",
  },
  description:
    "Pre-order fresh, locally grown harvest directly from verified farmers through KrishiHaat.",
  keywords: [
    "KrishiHaat",
    "Fresh vegetables",
    "Farm to home",
    "Harvest pre-order",
    "Bangladesh agriculture",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Navbar />
        {children}
        <Footer />
        <Toaster position="top-right" richColors closeButton duration={4000} />
      </body>
    </html>
  );
}
