import type { Metadata } from "next";
import { BadgeCheck, ShieldAlert, ShieldX } from "lucide-react";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { formatDate, GENDER_LABEL, requestTime, STATUS_LABEL } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ផ្ទៀងផ្ទាត់កាតបុគ្គលិក", robots: { index: false, follow: false } };

export default async function VerifyPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [settings, admin] = await Promise.all([getSettings(), isAdmin()]);
  const e = /^[A-Za-z0-9]{16,64}$/.test(token)
    ? await prisma.employee.findUnique({ where: { qrToken: token }, include: { department: true } })
    : null;

  const brand = settings.primaryColor;

  if (!e) {
    return (
      <Shell brand={brand} company={settings.companyNameKh || settings.companyName} logo={settings.logoUrl}>
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <ShieldX className="h-16 w-16 text-red-500" />
          <h1 className="text-xl font-bold text-red-700">កាតមិនត្រឹមត្រូវ</h1>
          <p className="text-sm text-slate-500">QR Code នេះមិនមាននៅក្នុងប្រព័ន្ធ ឬត្រូវបានដកហូតហើយ។<br />This card is not valid.</p>
        </div>
      </Shell>
    );
  }

  // Admins (logged in) see everything; the public only sees fields enabled in Settings.
  const show = (k: string) => admin || settings.publicFields.includes(k);
  const expired = !!e.expiryDate && e.expiryDate.getTime() < requestTime();
  const valid = e.status === "ACTIVE" && !expired;

  const rows: [string, string, string | null | undefined][] = [
    ["employeeCode", "អត្តលេខ / ID", e.employeeCode],
    ["position", "មុខតំណែង / Position", e.position],
    ["department", "ផ្នែក / Department", e.department ? [e.department.nameKh, e.department.name].filter(Boolean).join(" · ") : null],
    ["gender", "ភេទ / Gender", `${GENDER_LABEL[e.gender].kh} / ${GENDER_LABEL[e.gender].en}`],
    ["nationality", "សញ្ជាតិ / Nationality", e.nationality],
    ["dateOfBirth", "ថ្ងៃកំណើត / Date of birth", formatDate(e.dateOfBirth)],
    ["joinDate", "ចូលបម្រើការងារ / Joined", formatDate(e.joinDate)],
    ["expiryDate", "ផុតកំណត់កាត / Valid until", formatDate(e.expiryDate)],
    ["phone", "ទូរស័ព្ទ / Phone", e.phone],
    ["email", "អ៊ីមែល / Email", e.email],
    ["address", "អាសយដ្ឋាន / Address", e.address],
    ["salary", "ប្រាក់ខែ / Salary", e.salary ? `$${e.salary.toFixed(2)}` : null],
  ];

  return (
    <Shell brand={brand} company={settings.companyNameKh || settings.companyName} logo={settings.logoUrl}>
      <div
        className={`mb-5 flex items-center gap-3 rounded-xl px-4 py-3 ${valid ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}
      >
        {valid ? <BadgeCheck className="h-7 w-7 shrink-0" /> : <ShieldAlert className="h-7 w-7 shrink-0" />}
        <div>
          <div className="font-bold">{valid ? "កាតត្រឹមត្រូវ · Valid card" : expired ? "កាតផុតកំណត់ · Expired" : "មិនសកម្ម · Not active"}</div>
          <div className="text-xs opacity-80">
            {STATUS_LABEL[e.status].kh} / {STATUS_LABEL[e.status].en}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center text-center">
        {show("photo") && e.photoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.photoUrl} alt="" className="mb-4 h-36 w-28 rounded-xl object-cover shadow-md ring-4 ring-white" />
        )}
        {show("nameKh") && <h1 className="text-2xl font-bold" style={{ color: brand }}>{e.nameKh}</h1>}
        {show("nameEn") && <div className="text-lg font-semibold uppercase tracking-wide text-slate-700">{e.nameEn}</div>}
      </div>

      <dl className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200">
        {rows
          .filter(([k, , v]) => show(k) && v)
          .map(([k, label, v]) => (
            <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-right font-medium">{v}</dd>
            </div>
          ))}
      </dl>

      {admin && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          អ្នកកំពុងមើលជា Admin — ព័ត៌មានឯកជនទាំងអស់ត្រូវបានបង្ហាញ។ សាធារណជនឃើញតែព័ត៌មានដែលបានអនុញ្ញាតក្នុង ការកំណត់ ប៉ុណ្ណោះ។
        </p>
      )}
      <p className="mt-6 text-center text-xs text-slate-400">ផ្ទៀងផ្ទាត់នៅ {formatDate(new Date())}</p>
    </Shell>
  );
}

function Shell({ children, brand, company, logo }: { children: React.ReactNode; brand: string; company: string; logo: string | null }) {
  return (
    <div className="min-h-screen bg-slate-100 pb-10">
      <div className="h-36" style={{ background: brand }} />
      <div className="mx-auto -mt-24 max-w-md px-4">
        <div className="mb-4 flex items-center justify-center gap-3 text-white">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="h-10 w-10 rounded-lg bg-white object-contain p-1" />
          )}
          <span className="text-lg font-bold">{company}</span>
        </div>
        <div className="rounded-2xl bg-white p-6 shadow-xl">{children}</div>
      </div>
    </div>
  );
}

