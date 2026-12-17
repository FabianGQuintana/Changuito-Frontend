import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { SearchHost } from "@/components/busqueda/SearchHost";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { HideOnAdmin } from "@/components/layout/HideOnAdmin";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { UserProvider } from "@/components/providers/UserProvider";
import { WakeBackend } from "@/components/providers/WakeBackend";
import { ToastProvider } from "@/components/ui/Toast";
import { StatusIslandProvider } from "@/components/ui/StatusIsland";
import { getOptionalUser } from "@/lib/user";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "Changuito",
  description: "Compará precios de supermercados y encontrá dónde te conviene comprar",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <div aria-hidden="true" className="ambiente" />
        <UserProvider userPromise={getOptionalUser()}>
          <ToastProvider>
          <StatusIslandProvider>
          <WakeBackend />
          {/* Suspense: en rutas dinámicas (/listas/[id], /comercios/[id]) la ruta recién se conoce al pedirla */}
          <Suspense fallback={<div aria-hidden="true" className="h-16 bg-verde" />}>
            <Navbar />
          </Suspense>
          <div className="flex flex-1 flex-col">{children}</div>
          <Suspense fallback={null}>
            <SearchHost />
          </Suspense>
          <Suspense fallback={null}>
            <HideOnAdmin><Footer /></HideOnAdmin>
          </Suspense>
          {/* En mobile la navegación va en una barra fija abajo */}
          <Suspense fallback={null}>
            <MobileTabBar />
          </Suspense>
          </StatusIslandProvider>
          </ToastProvider>
        </UserProvider>
      </body>
    </html>
  );
}
