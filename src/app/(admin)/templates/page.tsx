import Link from "next/link";
import { LayoutGrid, Shapes, Star } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { prisma } from "@/lib/db";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { NewTemplateDialog } from "./new-template-dialog";
import { TemplateActions } from "./template-actions";
import { AutoThumbLoader } from "./auto-thumb-loader";
import { getCompanyInfo } from "@/lib/settings";
import type { CardDesign } from "@/lib/card/types";

export default async function TemplatesPage() {
  const { t } = await getT();
  const templates = await prisma.cardTemplate.findMany({
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    select: { id: true, name: true, widthMm: true, heightMm: true, thumbnail: true, isDefault: true, updatedAt: true, _count: { select: { cards: true } } },
  });
  // Designs are only needed for templates that still lack a preview image.
  const missing = templates.filter((x) => !x.thumbnail).map((x) => x.id);
  const [designs, company] = await Promise.all([
    missing.length ? prisma.cardTemplate.findMany({ where: { id: { in: missing } }, select: { id: true, design: true } }) : [],
    getCompanyInfo(),
  ]);
  const designById = new Map(designs.map((d) => [d.id, d.design as unknown as CardDesign]));

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={t("tpl.title")}
        subtitle={t("tpl.subtitle")}
        actions={
          <>
            <Link href="/templates/gallery">
              <Button variant="outline">
                <LayoutGrid className="h-4 w-4" /> {t("tpl.gallery")}
              </Button>
            </Link>
            <NewTemplateDialog />
          </>
        }
      />
      {templates.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-20 text-center">
          <Shapes className="h-10 w-10 text-slate-300" />
          <p className="text-slate-500">{t("tpl.empty")}</p>
          <Link href="/templates/gallery"><Button><LayoutGrid className="h-4 w-4" /> {t("tpl.gallery")}</Button></Link>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((tp) => (
            <Card key={tp.id} className="group overflow-hidden">
              <Link href={`/designer/${tp.id}`} className="canvas-bg flex aspect-[4/3] items-center justify-center p-4">
                {tp.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tp.thumbnail} alt="" className="max-h-full max-w-full rounded-md shadow-lg transition group-hover:scale-[1.03]" />
                ) : designById.get(tp.id) ? (
                  <AutoThumbLoader id={tp.id} design={designById.get(tp.id)!} company={company} landscape={tp.widthMm >= tp.heightMm} />
                ) : (
                  <div
                    className="rounded-md bg-white shadow-lg"
                    style={{ aspectRatio: `${tp.widthMm}/${tp.heightMm}`, height: tp.widthMm > tp.heightMm ? "60%" : "90%" }}
                  />
                )}
              </Link>
              <div className="flex items-start gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link href={`/designer/${tp.id}`} className="truncate font-semibold hover:text-brand">{tp.name}</Link>
                    {tp.isDefault && (
                      <Badge className="bg-amber-100 text-amber-800">
                        <Star className="mr-1 h-3 w-3" /> {t("tpl.default")}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {tp.widthMm}×{tp.heightMm}mm · {t("tpl.used", { n: tp._count.cards })} · {formatDate(tp.updatedAt)}
                  </div>
                </div>
                <TemplateActions id={tp.id} isDefault={tp.isDefault} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
