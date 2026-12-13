import React, { useEffect, useState } from "react";
import { BarChart3, BriefcaseBusiness, Home, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Logo from "@/components/Logo";
import Tokens from "./Tokens";
import { getJSON } from "@/lib/api";
import { cn } from "@/lib/utils";

const CURRENT_USER = { name: "Shambhavi Rajpoot", role: "HR · KPMG" };

const navItems = [
  { title: "Overview", url: "/home", icon: Home },
  { title: "Jobs", url: "/jobs", icon: BriefcaseBusiness, countKey: "jobs" },
  { title: "Candidates", icon: Users, soon: true },
  { title: "Insights", icon: BarChart3, soon: true },
];

const isActive = (pathname, url) =>
  pathname === url ||
  (url === "/jobs" &&
    (pathname.startsWith("/jobs/") || pathname.startsWith("/applications/")));

export function AppSidebar() {
  const { pathname } = useLocation();
  const [counts, setCounts] = useState({});

  useEffect(() => {
    const ctrl = new AbortController();
    getJSON("/api/jobs?page=1&limit=1", { signal: ctrl.signal })
      .then((data) => setCounts({ jobs: data.meta?.total }))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  return (
    <Sidebar variant="inset" className="bg-cream px-2 py-4">
      <SidebarHeader className="px-2">
        <Logo className="text-[22px]" />
      </SidebarHeader>

      <SidebarContent className="mt-6">
        <nav aria-label="Main">
          <SidebarMenu className="gap-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const base =
                "flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm";

              if (item.soon) {
                return (
                  <SidebarMenuItem key={item.title}>
                    <span
                      aria-disabled="true"
                      className={cn(base, "text-ink-muted cursor-default")}
                    >
                      <Icon className="size-[18px]" aria-hidden="true" />
                      {item.title}
                      <span className="bg-chip ml-auto rounded-full px-2 py-0.5 text-[11px]">
                        Soon
                      </span>
                    </span>
                  </SidebarMenuItem>
                );
              }

              const active = isActive(pathname, item.url);
              const count = item.countKey ? counts[item.countKey] : undefined;
              return (
                <SidebarMenuItem key={item.title}>
                  <Link
                    to={item.url}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      base,
                      active
                        ? "bg-nav-active text-ink font-medium"
                        : "text-ink-muted hover:bg-chip hover:text-ink",
                    )}
                  >
                    <Icon className="size-[18px]" aria-hidden="true" />
                    {item.title}
                    {typeof count === "number" && (
                      <span className="text-ink-muted ml-auto text-xs font-normal">
                        {count}
                      </span>
                    )}
                  </Link>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </nav>
      </SidebarContent>

      <SidebarFooter className="gap-4 px-2">
        <Tokens consumed={39000} total={100000} />
        <div className="flex items-center gap-2.5 px-1">
          <div className="bg-brand flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white">
            SR
          </div>
          <div className="min-w-0">
            <div className="text-ink truncate text-[13px] font-medium">
              {CURRENT_USER.name}
            </div>
            <div className="text-ink-muted text-xs">{CURRENT_USER.role}</div>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
