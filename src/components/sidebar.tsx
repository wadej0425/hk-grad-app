"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  User,
  School,
  BookOpen,
  Target,
  FileText,
  ClipboardList,
  GraduationCap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "仪表盘", icon: LayoutDashboard },
  { href: "/profile", label: "学生档案", icon: User },
  { href: "/schools", label: "学校浏览", icon: School },
  { href: "/programs", label: "项目库", icon: BookOpen },
  { href: "/match", label: "智能匹配", icon: Target },
  { href: "/essays", label: "文书工作台", icon: FileText },
  { href: "/applications", label: "申请追踪", icon: ClipboardList },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-[var(--border)] bg-[var(--sidebar)]">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b border-[var(--border)] px-6">
        <GraduationCap className="h-7 w-7 text-[var(--primary)]" />
        <div>
          <div className="text-sm font-bold leading-tight">港研申请助手</div>
          <div className="text-[10px] text-[var(--muted)]">HK Grad Apply</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                active
                  ? "bg-[var(--primary)]/15 text-[var(--primary)] font-medium"
                  : "text-[var(--muted)] hover:bg-[var(--card-hover)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--border)] p-4 text-[10px] text-[var(--muted)]">
        DIY 香港研究生申请 · MVP
      </div>
    </aside>
  );
}
