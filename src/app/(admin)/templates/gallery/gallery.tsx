"use client";

import { useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { CheckCircle2, Layers, Loader2, RectangleHorizontal, RectangleVertical, Sparkles } from "lucide-react";
import { createTemplate, installAllPresets } from "@/app/actions/templates";
import { Button, Card } from "@/components/ui";
import { sampleCardData, type CompanyInfo } from "@/lib/card/fields";
import { buildPreset, PRESETS, type Orientation } from "@/lib/card/presets";
import type { DataLayout } from "@/lib/card/layouts";
import { renderSide } from "@/lib/card/render";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

type Thumbs = Record<string, { front?: string; back?: string }>;

function UseButton() {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <Button size="sm" disabled={pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {t("gal.use")}
    </Button>
  );
}

export function Gallery({ company }: { company: CompanyInfo }) {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [orientation, setOrientation] = useState<Orientation>("landscape");
  const [layout, setLayout] = useState<DataLayout>("classic");
  const [thumbs, setThumbs] = useState<Record<string, Thumbs>>({});
  const tkey = `${orientation}:${layout}`;
  const [installing, startInstall] = useTransition();
  const [installed, setInstalled] = useState<number | null>(null);

  // Render thumbnails progressively, one style at a time.
  useEffect(() => {
    let alive = true;
    const data = sampleCardData(company);
    (async () => {
      for (const p of PRESETS) {
        if (!alive) return;
        const d = buildPreset(p.id, orientation, layout)!;
        const ratio = (orientation === "landscape" ? 520 : 330) / d.width;
        const [front, back] = await Promise.all([
          renderSide(d, "front", data, { pixelRatio: ratio, placeholders: true }),
          renderSide(d, "back", data, { pixelRatio: ratio, placeholders: true }),
        ]);
        if (!alive) return;
        setThumbs((prev) => ({ ...prev, [`${orientation}:${layout}`]: { ...prev[`${orientation}:${layout}`], [p.id]: { front, back } } }));
      }
    })();
    return () => {
      alive = false;
    };
  }, [orientation, layout, company]);

  const oLabel = orientation === "landscape" ? t("gal.landscape") : t("gal.portrait");

  return (
    <div>
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        {(["classic", "bilingual", "compact"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLayout(l)}
            className={cn(
              "rounded-[var(--r-card)] border p-3 text-left transition",
              layout === l ? "border-brand bg-brand/5 ring-2 ring-brand/20" : "border-slate-200 bg-white hover:border-slate-300",
            )}
          >
            <div className="font-semibold">{t(`gal.layout.${l}`)}</div>
            <div className="text-sm text-slate-500">{t(`gal.layout.${l}Desc`)}</div>
          </button>
        ))}
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1 rounded-lg bg-white p-1 shadow-sm ring-1 ring-slate-200">
          {(["landscape", "portrait"] as const).map((o) => (
            <button
              key={o}
              onClick={() => setOrientation(o)}
              className={cn("flex items-center gap-2 rounded-md px-4 py-2 text-sm", orientation === o ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-50")}
            >
              {o === "landscape" ? <RectangleHorizontal className="h-4 w-4" /> : <RectangleVertical className="h-4 w-4" />}
              {o === "landscape" ? t("gal.landscape") : t("gal.portrait")}
            </button>
          ))}
        </div>
        <Button
          variant="outline"
          className="ml-auto"
          disabled={installing}
          onClick={() =>
            startInstall(async () => {
              const n = await installAllPresets(layout);
              setInstalled(n);
              router.refresh();
            })
          }
        >
          {installing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Layers className="h-4 w-4" />} {t("gal.installAll")}
        </Button>
        {installed !== null && (
          <span className="flex items-center gap-1 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4" /> {t("gal.installed", { n: installed })}
          </span>
        )}
      </div>

      <div className={cn("grid gap-5", orientation === "landscape" ? "lg:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-3")}>
        {PRESETS.map((p) => {
          const th = thumbs[tkey]?.[p.id];
          const name = `${t("gal.style", { id: p.id })} · ${lang === "km" ? p.km : p.en}`;
          return (
            <Card key={p.id} className="overflow-hidden">
              <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
                <div className="flex -space-x-1">
                  {p.colors.map((c) => (
                    <span key={c} className="h-4 w-4 rounded-full ring-2 ring-white" style={{ background: c }} />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{name}</div>
                  <div className="text-sm text-slate-500">{p.lang === "km" ? t("gal.khmer") : t("gal.english")} · {oLabel} · {t(`gal.layout.${layout}`)}</div>
                </div>
                <form action={createTemplate}>
                  <input type="hidden" name="kind" value={`preset:${p.id}:${orientation}:${layout}`} />
                  <input type="hidden" name="name" value={`${name} (${oLabel}${layout === "classic" ? "" : ` · ${t(`gal.layout.${layout}`)}`})`} />
                  <UseButton />
                </form>
              </div>
              <div className="flex items-center justify-center gap-3 bg-slate-100 p-4">
                {(["front", "back"] as const).map((s) => (
                  <div key={s} className="min-w-0 flex-1 text-center">
                    {th?.[s] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={th[s]} alt={`${name} ${s}`} className="mx-auto w-full rounded-md shadow-lg" />
                    ) : (
                      <div className={cn("flex items-center justify-center rounded-md bg-white/60", orientation === "landscape" ? "aspect-[85.6/54]" : "aspect-[54/85.6]")}>
                        <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                      </div>
                    )}
                    <div className="mt-1.5 text-xs text-slate-500">{s === "front" ? t("gal.front") : t("gal.back")}</div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
