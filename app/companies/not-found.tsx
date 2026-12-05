import Link from "next/link";

export default function NotFound() {
  return <div className="space-y-4"><h1 className="text-2xl font-bold">Company not found</h1><p>This company is unavailable or has not been published.</p><Link className="underline" href="/companies">Browse companies</Link></div>;
}
