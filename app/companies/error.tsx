"use client";

import Link from "next/link";

export default function CompanyError() {
  return <div role="alert" className="space-y-4"><h1 className="text-xl font-semibold">Company information is unavailable</h1><p>Please return later.</p><Link className="underline" href="/companies">Back to companies</Link></div>;
}
