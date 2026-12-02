import Link from "next/link";
import { Shapes, Star } from "lucide-react";
import { prisma } from "@/lib/db";
import { Badge, Card, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { NewTemplateDialog } from "./new-template-dialog";
import { TemplateActions } from "./template-actions";

export default async function TemplatesPage() {
  const templates = await prisma.cardTemplate.findMany({
    orderBy: [{ isDefault: "desc" }, { updatedAt: "desc" }],
    select: { id: true, name: true, widthMm: true, heightMm: true, thumbnail: true, isDefault: true, updatedAt: true, _count: { select: { cards: true } } },
  });

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="គំរូកាត & រចនា"
        subtitle="រចនាកាតដោយដៃ ឬ Upload រូបគំរូកាតដែលមាន ហើយភ្ជាប់ទិន្នន័យបុគ្គលិក"
        actions={<NewTemplateDialog />}
      />
      {templates.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-20 text-center">
          <Shapes className="h-10 w-10 text-slate-300" />
          <p className="text-slate-500">មិនទាន់មានគំរូកាត។ ចុច “គំរូថ្មី” ដើម្បីចាប់ផ្ដើម។</p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((t) => (
            <Card key={t.id} className="group overflow-hidden">
              <Link href={`/designer/${t.id}`} className="canvas-bg flex aspect-[4/3] items-center justify-center p-4">
                {t.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.thumbnail} alt="" className="max-h-full max-w-full rounded-md shadow-lg transition group-hover:scale-[1.03]" />
                ) : (
                  <div
                    className="rounded-md bg-white shadow-lg"
                    style={{ aspectRatio: `${t.widthMm}/${t.heightMm}`, height: t.widthMm > t.heightMm ? "60%" : "90%" }}
                  />
                )}
              </Link>
              <div className="flex items-start gap-2 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Link href={`/designer/${t.id}`} className="truncate font-semibold hover:text-brand">{t.name}</Link>
                    {t.isDefault && (
                      <Badge className="bg-amber-100 text-amber-800">
                        <Star className="mr-1 h-3 w-3" /> លំនាំដើម
                      </Badge>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    {t.widthMm}×{t.heightMm}mm · ប្រើ {t._count.cards} ដង · {formatDate(t.updatedAt)}
                  </div>
                </div>
                <TemplateActions id={t.id} isDefault={t.isDefault} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
