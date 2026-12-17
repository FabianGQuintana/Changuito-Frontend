import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Catalog } from "./Catalog";

export const metadata: Metadata = { title: "Catálogo de componentes · Changuito", robots: { index: false, follow: false } };

export default function DesignPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Catalog />;
}
