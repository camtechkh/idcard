"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { IdCard, Loader2 } from "lucide-react";
import { Button, Input, Label } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setBusy(false);
    if (res.ok) {
      router.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
    } else {
      setError((await res.json()).error ?? "Login failed");
    }
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-700 text-white">
          <IdCard className="h-7 w-7" />
        </div>
        <h1 className="text-xl font-bold">Employee ID Card System</h1>
        <p className="text-sm text-slate-500">ចូលប្រើប្រព័ន្ធគ្រប់គ្រងកាតបុគ្គលិក</p>
      </div>
      <Label htmlFor="pw">ពាក្យសម្ងាត់ Admin</Label>
      <Input id="pw" type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <Button className="mt-5 w-full bg-blue-700 hover:bg-blue-800" disabled={busy || !password}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />} ចូល
      </Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-slate-100 p-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
