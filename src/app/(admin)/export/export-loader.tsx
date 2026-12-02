"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { ExportStudio as T } from "./export-studio";

const ExportStudio = dynamic(() => import("./export-studio").then((m) => m.ExportStudio), {
  ssr: false,
  loading: () => <div className="py-20 text-center text-slate-500">កំពុងផ្ទុក...</div>,
});

export function ExportLoader(props: ComponentProps<typeof T>) {
  return <ExportStudio {...props} />;
}
