"use client";

import { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import { BACKGROUNDS } from "@/lib/card/backgrounds";
import { renderSide } from "@/lib/card/render";
import { SAMPLE_DATA } from "@/lib/card/fields";
import type { CardDesign, CardSide } from "@/lib/card/types";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { Section } from "./properties";

const thumbCache = new Map<string, string>();

export function BackgroundPicker({
  width,
  height,
  current,
  onApply,
}: {
  width: number;
  height: number;
  current: string | null;
  onApply: (id: string | null, both: boolean) => void;
}) {
  const { t, lang } = useI18n();
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  const [both, setBoth] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      for (const bg of BACKGROUNDS) {
        const key = `${bg.id}:${width}x${height}`;
        let url = thumbCache.get(key);
        if (!url) {
          const r = bg.build(width, height);
          const side: CardSide = { background: { color: r.color, imageFit: "cover", borderColor: "#e5e7eb", borderWidth: 0, borderRadius: 0 }, elements: r.els };
          const d: CardDesign = { version: 1, width, height, front: side, back: side };
          url = await renderSide(d, "front", SAMPLE_DATA, { pixelRatio: 130 / Math.max(width, height), mimeType: "image/jpeg", quality: 0.85 });
          thumbCache.set(key, url);
        }
        if (!alive) return;
        setThumbs((p) => ({ ...p, [bg.id]: url! }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [width, height]);

  return (
    <Section title={t("bg.title")}>
      <p className="text-[11px] leading-relaxed text-slate-500">{t("bg.hint")}</p>
      <label className="flex items-center gap-2 text-xs text-slate-600">
        <input type="checkbox" checked={both} onChange={(e) => setBoth(e.target.checked)} /> {t("bg.both")}
      </label>
      <div className="grid grid-cols-4 gap-1.5">
        {BACKGROUNDS.map((bg) => (
          <button
            key={bg.id}
            type="button"
            title={`${bg.id} · ${lang === "km" ? bg.km : bg.en}`}
            onClick={() => onApply(bg.id, both)}
            className={cn(
              "relative overflow-hidden rounded-md border bg-white",
              width >= height ? "aspect-[85.6/54]" : "aspect-[54/85.6]",
              current === bg.id ? "border-brand ring-2 ring-brand/40" : "border-slate-200 hover:border-slate-400",
            )}
          >
            {thumbs[bg.id] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={thumbs[bg.id]} alt="" className="h-full w-full object-cover" />
            ) : (
              <Loader2 className="absolute inset-0 m-auto h-3.5 w-3.5 animate-spin text-slate-300" />
            )}
            <span className="absolute bottom-0 right-0 rounded-tl bg-black/55 px-1 text-[9px] text-white">{bg.id}</span>
          </button>
        ))}
      </div>
      {current && (
        <button type="button" onClick={() => onApply(null, both)} className="flex items-center gap-1 text-xs text-red-600 hover:underline">
          <X className="h-3.5 w-3.5" /> {t("bg.remove")}
        </button>
      )}
    </Section>
  );
}
