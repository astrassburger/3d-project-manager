import { Link, useRouter } from "@tanstack/react-router";
import { Building2, Check, ChevronsUpDown, LogOut, Settings } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/use-workspace";
import { useSignOut } from "@/hooks/use-sign-out";
import { initials } from "@/lib/slug";
import { storeActiveOrgId } from "@/services/organizations";
import { ROLE_LABELS } from "@/types/organization";

export function AppHeader() {
  const { user, profile, active, memberships } = useWorkspace();
  const router = useRouter();
  const signOut = useSignOut();
  const name = profile?.full_name || user.email || "Usuário";

  const switchOrg = (id: string) => {
    storeActiveOrgId(id);
    router.invalidate();
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-card/85 px-4 backdrop-blur sm:px-6">
      <SidebarTrigger aria-label="Abrir ou recolher menu" />
      <Separator orientation="vertical" className="h-6" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="max-w-[60vw] gap-2 px-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-navy text-navy-foreground">
              <Building2 className="size-4" />
            </span>
            <span className="truncate text-sm font-medium">{active.organization.name}</span>
            <ChevronsUpDown className="size-3.5 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Suas empresas</DropdownMenuLabel>
          {memberships.map((m) => (
            <DropdownMenuItem key={m.organization.id} onSelect={() => switchOrg(m.organization.id)}>
              <span className="flex-1 truncate">{m.organization.name}</span>
              <span className="text-xs text-muted-foreground">{ROLE_LABELS[m.role]}</span>
              {m.organization.id === active.organization.id ? <Check className="size-4 text-primary" /> : null}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 gap-2 px-1.5 sm:px-2" aria-label="Menu do perfil">
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initials(name)}</AvatarFallback>
              </Avatar>
              <span className="hidden max-w-40 truncate text-sm font-medium md:inline">{name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuLabel className="font-normal">
              <p className="truncate text-sm font-medium">{name}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/configuracoes">
                <Settings /> Configurações
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void signOut()} className="text-destructive focus:text-destructive">
              <LogOut /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
