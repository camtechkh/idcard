"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { Gallery as G } from "./gallery";

const Gallery = dynamic(() => import("./gallery").then((m) => m.Gallery), {
  ssr: false,
  loading: () => <div className="py-20 text-center text-slate-500">…</div>,
});

export function GalleryLoader(props: ComponentProps<typeof G>) {
  return <Gallery {...props} />;
}
