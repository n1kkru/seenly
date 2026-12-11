import type { ReactNode } from "react";
import "./page-layout.scss";

type Props = { children: ReactNode; sidebar: ReactNode; bottomNav: ReactNode };

export function PageLayout({ children, sidebar, bottomNav }: Props) {
  return (
    <div className="page-layout">
      {sidebar &&
        <div className="page-layout__sidebar">
          {sidebar}
        </div>
      }
      <div className="flex min-h-full flex-col pb-20 md:pb-0">
        <main className="mx-auto w-full max-w-3xl flex-1">{children}</main>
        {bottomNav}
      </div>
    </div>
  );
}
