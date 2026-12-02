import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { printersQuery } from "@/services/operations";
import { PrintersPage, type PrinterSearch } from "@/components/printers/PrintersPage";
import { Button } from "@/components/ui/button";
export const Route=createFileRoute("/_authenticated/_workspace/impressoras")({
 validateSearch:(raw:Record<string,unknown>):PrinterSearch=>{const s:Record<string,string>={};for(const k of ["tab","q","status","printer"])if(typeof raw[k]==="string")s[k]=raw[k];return s;},
 head:()=>({meta:[{title:"Impressoras — 3D Manager"},{name:"description",content:"Equipamentos, custos de depreciação e energia, manutenção e horas operacionais."},{property:"og:title",content:"Impressoras — 3D Manager"},{property:"og:description",content:"Gestão de equipamentos e histórico de custos e manutenção."},{property:"og:type",content:"website"},{name:"twitter:card",content:"summary"}]}),
 loader:async({context})=>{await context.queryClient.ensureQueryData(printersQuery(context.workspace.active.organization.id));},
 component:Page,errorComponent:ErrorPage,notFoundComponent:()=> <p>Impressora não encontrada.</p>
});
function Page(){const search=Route.useSearch();const navigate=useNavigate({from:Route.fullPath});return <PrintersPage search={search} onSearch={patch=>{void navigate({search:prev=>({...prev,...patch}),replace:true});}}/>;}
function ErrorPage(){const router=useRouter();return <div role="alert" className="space-y-4"><p>Não foi possível carregar as impressoras.</p><Button onClick={()=>void router.invalidate()}>Tentar novamente</Button></div>;}
