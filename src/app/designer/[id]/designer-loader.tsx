"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { ComponentProps } from "react";
import type { Designer as DesignerType } from "@/components/designer/designer";

// Konva needs `window`, so the editor is client-only.
const Designer = dynamic(() => import("@/components/designer/designer").then((m) => m.Designer), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-slate-500">
      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> កំពុងបើកកម្មវិធីរចនា...
    </div>
  ),
});

export function DesignerLoader(props: ComponentProps<typeof DesignerType>) {
  return <Designer {...props} />;
}
