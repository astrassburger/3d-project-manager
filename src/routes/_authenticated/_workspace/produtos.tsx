import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { productsQuery } from "@/services/products";
import { ProductsPage, type ProductSearch } from "@/components/products/ProductsPage";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/_authenticated/_workspace/produtos")({
  validateSearch:(raw:Record<string,unknown>):ProductSearch=>{const s:Record<string,string>={};for(const k of ["product","version","tab","q","category","status"])if(typeof raw[k]==="string"&&raw[k])s[k]=raw[k];return s;},
  head: () => ({ meta: [
    { title: "Produtos — 3D Manager" },
    { name: "description", content: "Catálogo de produtos, versões, fichas técnicas, composição e arquivos." },
    { property: "og:title", content: "Produtos — 3D Manager" },
    { property: "og:description", content: "Produtos, versões e fichas técnicas para impressão 3D." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  loader:async({context})=>{await context.queryClient.ensureQueryData(productsQuery(context.workspace.active.organization.id));},
  component: Page, errorComponent: ErrorPage, notFoundComponent: () => <p>Produto não encontrado.</p>,
});
function Page(){const search=Route.useSearch();const navigate=useNavigate({from:Route.fullPath});return <ProductsPage search={search} onSearch={patch=>{void navigate({search:prev=>{const next={...prev,...patch};for(const k of Object.keys(next) as (keyof ProductSearch)[])if(next[k]===undefined)delete next[k];return next;},replace:true});}}/>;}
function ErrorPage(){const router=useRouter();return <div role="alert" className="space-y-4"><p>Não foi possível carregar os produtos.</p><Button onClick={()=>void router.invalidate()}>Tentar novamente</Button></div>;}
