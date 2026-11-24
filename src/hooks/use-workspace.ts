import { useRouteContext } from "@tanstack/react-router";

/** Empresa ativa, papel do usuário e perfil — disponível em todas as páginas internas. */
export function useWorkspace() {
  const ctx = useRouteContext({ from: "/_authenticated/_workspace" });
  return { user: ctx.user, ...ctx.workspace };
}
