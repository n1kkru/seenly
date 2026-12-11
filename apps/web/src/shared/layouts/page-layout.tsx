import type { ReactNode } from "react";

type Props = { children: ReactNode; sidebar: ReactNode; bottomNav: ReactNode };

export function PageLayout({ children, sidebar, bottomNav }: Props) {
  return (
    <div className="min-h-full md:grid md:grid-cols-[220px_1fr]">
      {sidebar}
      <div className="flex min-h-full flex-col pb-20 md:pb-0">
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
        {bottomNav}
      </div>
    </div>
  );
}
