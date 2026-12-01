import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { filamentsQuery } from "@/services/operations";
import { FilamentsPage, type FilamentSearch } from "@/components/filaments/FilamentsPage";
import { Button } from "@/components/ui/button";
export const Route=createFileRoute("/_authenticated/_workspace/filamentos")({
 validateSearch:(raw:Record<string,unknown>):FilamentSearch=>{const s:Record<string,string>={};for(const k of ["tab","q","type","brand","color","status","sort","material","spool","kind","from","to"])if(typeof raw[k]==="string")s[k]=raw[k];return s;},
 head:()=>({meta:[{title:"Filamentos — 3D Manager"},{name:"description",content:"Catálogo de materiais, compras, rolos e estoque em gramas."},{property:"og:title",content:"Filamentos — 3D Manager"},{property:"og:description",content:"Gestão de filamentos, estoque e histórico de movimentações."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),
 loader:async({context})=>{await context.queryClient.ensureQueryData(filamentsQuery(context.workspace.active.organization.id));},
 component:Page,errorComponent:ErrorPage,notFoundComponent:()=> <p>Registro não encontrado.</p>
});
function Page(){const search=Route.useSearch();const navigate=useNavigate({from:Route.fullPath});return <FilamentsPage search={search} onSearch={patch=>{void navigate({search:prev=>({...prev,...patch}),replace:true});}}/>;}
function ErrorPage(){const router=useRouter();return <div role="alert" className="space-y-4"><p>Não foi possível carregar os filamentos.</p><Button onClick={()=>void router.invalidate()}>Tentar novamente</Button></div>;}
