import { cookies, headers } from "next/headers"

import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import SnakeGameClient from "@/components/game/SnakeGameClient"

import "@/app/dashboard/theme.css"

export default async function GamePage() {
  // Check authentication
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true"

  return (
    <SidebarProvider
      defaultOpen={defaultOpen}
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="flex-1 p-6">
            <div className="max-w-4xl mx-auto">
              <SnakeGameClient />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}