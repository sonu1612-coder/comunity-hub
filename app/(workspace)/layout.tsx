import { Suspense } from "react";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";

export default function WorkspaceLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f6f6f7] text-zinc-900">
      <Suspense fallback={<SiteHeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1 flex flex-col">{children}</main>
    </div>
  );
}
