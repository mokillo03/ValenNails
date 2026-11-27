import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ValenNails - Estudio de Manicuría & Nail Art",
  description: "Reserva tu turno online y descubre nuestros servicios exclusivos de manicuría en ValenNails.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col font-sans bg-[#FFF7FA] text-[#4A2535] selection:bg-pink-200 selection:text-pink-900">
        {children}
      </body>
    </html>
  );
}
