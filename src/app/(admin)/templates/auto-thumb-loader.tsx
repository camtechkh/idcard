"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import type { AutoThumb as T } from "./auto-thumb";

// Konva needs the browser.
const AutoThumb = dynamic(() => import("./auto-thumb").then((m) => m.AutoThumb), { ssr: false });

export function AutoThumbLoader(props: ComponentProps<typeof T>) {
  return <AutoThumb {...props} />;
}
