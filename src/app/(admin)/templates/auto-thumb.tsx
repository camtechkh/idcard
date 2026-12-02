"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { saveTemplateThumbnail } from "@/app/actions/templates";
import { sampleCardData, type CompanyInfo } from "@/lib/card/fields";
import { renderSide } from "@/lib/card/render";
import type { CardDesign } from "@/lib/card/types";

// Render one template at a time so a page full of new templates stays responsive.
let queue: Promise<unknown> = Promise.resolve();

/** Preview for a template that has no saved thumbnail: render once, then store it. */
export function AutoThumb({ id, design, company, landscape }: { id: string; design: CardDesign; company: CompanyInfo; landscape: boolean }) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    queue = queue.then(async () => {
      if (!alive) return;
      try {
        const url = await renderSide(design, "front", sampleCardData(company), {
          pixelRatio: 420 / Math.max(design.width, design.height),
          mimeType: "image/jpeg",
          quality: 0.8,
          placeholders: true,
        });
        if (!alive) return;
        setSrc(url);
        await saveTemplateThumbnail(id, url).catch(() => undefined);
      } catch {
        /* leave placeholder */
      }
    });
    return () => {
      alive = false;
    };
  }, [id, design, company]);

  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className="max-h-full max-w-full rounded-md shadow-lg transition group-hover:scale-[1.03]" />;
  }
  return (
    <div className="flex items-center justify-center rounded-md bg-white shadow-lg" style={{ aspectRatio: landscape ? "85.6/54" : "54/85.6", height: landscape ? "60%" : "90%" }}>
      <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
    </div>
  );
}
