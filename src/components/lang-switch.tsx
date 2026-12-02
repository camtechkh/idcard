"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Languages } from "lucide-react";
import { setLang } from "@/app/actions/lang";
import { useI18n } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** ខ្មែរ | EN toggle. */
export function LangSwitch({ className, compact }: { className?: string; compact?: boolean }) {
  const { lang } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  const pick = (l: "km" | "en") => {
    if (l === lang) return;
    start(async () => {
      await setLang(l);
      router.refresh();
    });
  };
  return (
    <div className={cn("flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs", pending && "opacity-60", className)}>
      {!compact && <Languages className="mx-1 h-3.5 w-3.5 text-slate-500" />}
      {(["km", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => pick(l)}
          className={cn("flex-1 rounded-md px-2.5 py-1", lang === l ? "bg-white font-semibold text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800")}
        >
          {l === "km" ? "ខ្មែរ" : "EN"}
        </button>
      ))}
    </div>
  );
}
