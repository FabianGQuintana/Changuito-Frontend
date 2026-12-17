"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";
import type SheetPanel from "@/components/ui/SheetPanel";

const Panel = dynamic(() => import("@/components/ui/SheetPanel"), { ssr: false });

/** Panel secundario: hoja que sube desde abajo en celular (se cierra arrastrando) y lateral en escritorio. */
export function Sheet(props: ComponentProps<typeof SheetPanel>) {
  const [used, setUsed] = useState(false);
  if (props.open && !used) setUsed(true);
  return used ? <Panel {...props} /> : null;
}
