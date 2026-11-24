import { Link, useRouterState } from "@tanstack/react-router";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { MODULES } from "@/config/navigation";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { useWorkspace } from "@/hooks/use-workspace";

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state, setOpenMobile } = useSidebar();
  const { active } = useWorkspace();
  const main = MODULES.filter((m) => m.path !== "/configuracoes");
  const settings = MODULES.filter((m) => m.path === "/configuracoes");

  const renderItems = (items: typeof MODULES) =>
    items.map((m) => {
      const isActive = pathname === m.path || pathname.startsWith(m.path + "/");
      return (
        <SidebarMenuItem key={m.path}>
          <SidebarMenuButton asChild isActive={isActive} tooltip={m.label} className="h-9">
            <Link to={m.path} onClick={() => setOpenMobile(false)}>
              <m.icon />
              <span>{m.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      );
    });

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
        {state === "collapsed" ? <LogoMark className="mx-auto size-7" /> : <Logo inverted />}
      </SidebarHeader>
      <SidebarContent className="tech-grid">
        <SidebarGroup>
          <SidebarGroupLabel>Operação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(main)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>{renderItems(settings)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border group-data-[collapsible=icon]:hidden">
        <div className="px-2 py-1.5">
          <p className="text-[11px] uppercase tracking-wider text-sidebar-foreground/60">Empresa ativa</p>
          <p className="truncate text-sm font-medium text-sidebar-accent-foreground">{active.organization.name}</p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
