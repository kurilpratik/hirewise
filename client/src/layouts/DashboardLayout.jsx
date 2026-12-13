import React from "react";
import { Outlet } from "react-router-dom";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

const DashboardLayout = () => {
  return (
    <SidebarProvider className="bg-cream text-ink font-poppins">
      <AppSidebar />
      <SidebarInset className="border-line min-w-0 rounded-2xl border bg-white text-sm md:peer-data-[variant=inset]:shadow-none">
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardLayout;
