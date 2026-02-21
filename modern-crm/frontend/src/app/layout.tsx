import type { Metadata } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";

export const metadata: Metadata = {
  title: "Reservas.Events | Next-Gen AI CRM",
  description: "La plataforma inteligente que transforma la planeación de eventos mediante IA y automatización de alto nivel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body
        className="antialiased selection:bg-primary/30 selection:text-primary bg-background-dark min-h-screen flex flex-col"
        suppressHydrationWarning
      >
        <Navigation />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}


