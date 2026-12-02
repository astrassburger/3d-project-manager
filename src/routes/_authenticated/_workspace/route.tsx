import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import { getMyProfile, getStoredActiveOrgId, listMyMemberships, pickActiveMembership } from "@/services/organizations";

export const Route = createFileRoute("/_authenticated/_workspace")({
  beforeLoad: async ({ context }) => {
    const [memberships, profile] = await Promise.all([listMyMemberships(context.user.id), getMyProfile(context.user.id)]);
    const active = pickActiveMembership(memberships, getStoredActiveOrgId());
    if (!active) throw redirect({ to: "/onboarding" });
    return { workspace: { memberships, active, profile } };
  },
  component: WorkspaceLayout,
});

function WorkspaceLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <AppHeader />
        <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
