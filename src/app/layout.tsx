import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ValenNails - Sistema de Gestión y Reserva de Turnos",
  description: "Sistema web de gestión, catálogo de servicios y reserva de turnos para ValenNails.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
