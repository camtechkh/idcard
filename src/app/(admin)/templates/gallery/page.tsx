import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCompanyInfo } from "@/lib/settings";
import { getT } from "@/lib/i18n/server";
import { Button, PageHeader } from "@/components/ui";
import { GalleryLoader } from "./gallery-loader";

export default async function GalleryPage() {
  const [{ t }, company] = await Promise.all([getT(), getCompanyInfo()]);
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={t("gal.title")}
        subtitle={t("gal.subtitle")}
        actions={
          <Link href="/templates">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4" /> {t("common.back")}
            </Button>
          </Link>
        }
      />
      <GalleryLoader company={company} />
    </div>
  );
}
