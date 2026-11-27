import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ValenNails - Estudio de Manicuría",
  description: "Reserva tu turno y descubre nuestros servicios exclusivos de manicuría.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-[#FAF7F5] text-stone-800">
        {children}
      </body>
    </html>
  );
}
