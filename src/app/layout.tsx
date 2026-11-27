import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vaalen Nails — Salón de Uñas | Reserva de Turnos",
  description: "Sistema de reserva de turnos online y catálogo de servicios de manicuría en Vaalen Nails.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col font-sans bg-[#FDF9F8] text-[#2D2928] selection:bg-[#FCECE8] selection:text-[#8C4A3E]">
        {children}
      </body>
    </html>
  );
}
