import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

const DashboardLayout = () => {
  // Reopen the menu the way it was left (the sidebar writes this cookie).
  const [sidebarOpen] = useState(
    () => !document.cookie.includes("sidebar_state=false"),
  );
  // Switch the page to the dashboard's cool palette (see index.css) and back
  // to the landing page's cream when leaving.
  useEffect(() => {
    document.documentElement.classList.add("theme-dashboard");
    return () => document.documentElement.classList.remove("theme-dashboard");
  }, []);

  return (
    <SidebarProvider
      defaultOpen={sidebarOpen}
      className="bg-sidebar text-ink font-poppins"
      style={{ "--sidebar-width-icon": "4rem" }}
    >
      <AppSidebar />
      {/* The panel is its own scroll area, sized to the screen, so the sticky
          TopBar inside it never shifts and content is clipped to the rounded
          corners. */}
      <SidebarInset className="border-line scrollbar-hide h-svh min-w-0 overflow-y-auto rounded-2xl border bg-white text-sm md:h-[calc(100svh-1rem)] md:peer-data-[variant=inset]:shadow-none">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
