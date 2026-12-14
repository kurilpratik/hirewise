import React, { useEffect, useState } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Logo from "@/components/Logo";
import Tokens from "./Tokens";
import { getJSON } from "@/lib/api";
import { cn } from "@/lib/utils";

const CURRENT_USER = { name: "Shambhavi Rajpoot", role: "HR · KPMG" };
const SHORTCUT = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘B" : "Ctrl+B";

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

/** Shows the label beside an icon when the sidebar is collapsed to icons. */
function Hint({ show, label, children }) {
  if (!show) return children;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export function AppSidebar() {
  const { pathname } = useLocation();
  const { state, isMobile, toggleSidebar } = useSidebar();
  const [counts, setCounts] = useState({});
  // The phone menu is a drawer that always shows labels.
  const collapsed = state === "collapsed" && !isMobile;

  useEffect(() => {
    const ctrl = new AbortController();
    getJSON("/api/jobs?page=1&limit=1", { signal: ctrl.signal })
      .then((data) => setCounts({ jobs: data.meta?.total }))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  const ToggleIcon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const toggleLabel = collapsed ? "Expand menu" : "Collapse menu";

  return (
    <Sidebar
      variant="inset"
      collapsible="icon"
      className="bg-sidebar text-sidebar-foreground px-2 py-4"
    >
      {/* Same horizontal padding as the nav below: the logo lines up with the
          labels and the toggle with the counts on the right. */}
      <SidebarHeader
        className={cn(
          "flex-row items-center gap-0 px-2",
          collapsed && "justify-center",
        )}
      >
        {!collapsed && (
          // Labels start 40px into a nav item (12 padding, 18 icon, 10 gap).
          <Logo className="pl-10 text-[22px] text-white [&_span]:text-[#b9c0ff]" />
        )}
        {!isMobile && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={toggleLabel}
                aria-expanded={!collapsed}
                // 42px wide: the icon sits 12px from the edge, like the nav's
                // icons on the left and counts on the right.
                className={cn(
                  "flex size-[42px] shrink-0 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white",
                  !collapsed && "ml-auto",
                )}
              >
                <ToggleIcon className="size-[18px]" aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              {toggleLabel}
              <span className="ml-2 opacity-60">{SHORTCUT}</span>
            </TooltipContent>
          </Tooltip>
        )}
      </SidebarHeader>

      <SidebarContent className="mt-6">
        <nav aria-label="Main">
          <SidebarMenu className="gap-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const base = cn(
                "flex min-h-11 items-center rounded-lg text-sm",
                collapsed ? "mx-auto w-11 justify-center" : "gap-2.5 px-3",
              );

              if (item.soon) {
                return (
                  <SidebarMenuItem key={item.title}>
                    <Hint show={collapsed} label={`${item.title} · Soon`}>
                      <span
                        aria-disabled="true"
                        aria-label={collapsed ? `${item.title}, coming soon` : undefined}
                        tabIndex={collapsed ? 0 : undefined}
                        className={cn(base, "cursor-default text-white/60")}
                      >
                        <Icon className="size-[18px]" aria-hidden="true" />
                        {!collapsed && (
                          <>
                            {item.title}
                            <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/70">
                              Soon
                            </span>
                          </>
                        )}
                      </span>
                    </Hint>
                  </SidebarMenuItem>
                );
              }

              const active = isActive(pathname, item.url);
              const count = item.countKey ? counts[item.countKey] : undefined;
              return (
                <SidebarMenuItem key={item.title}>
                  <Hint
                    show={collapsed}
                    label={
                      typeof count === "number"
                        ? `${item.title} · ${count}`
                        : item.title
                    }
                  >
                    <Link
                      to={item.url}
                      aria-current={active ? "page" : undefined}
                      aria-label={collapsed ? item.title : undefined}
                      className={cn(
                        base,
                        active
                          ? "bg-sidebar-accent font-medium text-white"
                          : "text-white/75 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="size-[18px]" aria-hidden="true" />
                      {!collapsed && (
                        <>
                          {item.title}
                          {typeof count === "number" && (
                            <span className="ml-auto text-xs font-normal text-white/70">
                              {count}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </Hint>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </nav>
      </SidebarContent>

      <SidebarFooter className="px-2">
        <Tokens
          consumed={39000}
          total={100000}
          user={CURRENT_USER}
          collapsed={collapsed}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
