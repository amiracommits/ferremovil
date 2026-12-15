"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type AdminSidebarProps = {
  adminName: string;
};

const navigationItems = [
  {
    href: "/admin/productos",
    label: "Productos",
    icon: (
      <svg
        aria-hidden="true"
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m7.5 4.3 9 5.2v10l-9-5.2v-10Z" />
        <path d="m16.5 9.5 4-2.3v10l-4 2.3" />
        <path d="m7.5 4.3 4-2.3 9 5.2-4 2.3" />
        <path d="M7.5 14.3 3.5 12V2l4 2.3" />
      </svg>
    ),
  },
  {
    href: "/admin/ordenes",
    label: "Órdenes del día",
    icon: (
      <svg
        aria-hidden="true"
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3h12v18H6z" />
        <path d="M9 7h6M9 11h6M9 15h4" />
      </svg>
    ),
  },
  {
    href: "/admin/proveedores",
    label: "Proveedores",
    icon: (
      <svg
        aria-hidden="true"
        className="size-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 21h18M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-5h6v5M9 10h.01M15 10h.01M9 13h.01M15 13h.01" />
      </svg>
    ),
  },
];

export function AdminSidebar({ adminName }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="border-b border-border bg-surface lg:min-h-full lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
      <div className="px-4 py-5 sm:px-6 lg:p-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
          Panel administrativo
        </p>
        <p className="mt-2 truncate font-bold text-title">{adminName}</p>

        <nav aria-label="Administración" className="mt-5">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {navigationItems.map((item) => {
              const isActive = pathname.startsWith(item.href);

              return (
                <li key={item.href} className="shrink-0 lg:w-full">
                  <Link
                    href={item.href}
                    className={`flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-bold transition-colors ${
                      isActive
                        ? "bg-label text-on-label"
                        : "text-foreground hover:bg-surface-elevated hover:text-title"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
