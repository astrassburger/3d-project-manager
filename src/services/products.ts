import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { validateProductFile } from "@/lib/products";
export type Product=Tables<"products">;
export type Version=Tables<"product_versions">;
export type Component=Tables<"product_components">;
export type Material=Tables<"product_materials">;
export type ProductFile=Tables<"product_files">;
export type Category=Tables<"product_categories">;
export const productLabels={active:"Ativo",inactive:"Inativo",archived:"Arquivado"};
export const versionLabels={draft:"Rascunho",active:"Ativa",obsolete:"Obsoleta"};
export const extraLabels={component:"Componente adicional",finishing:"Acabamento",labor:"Mão de obra",packaging:"Embalagem",other:"Outro"};
export const historyLabels:Record<string,string>={product_created:"Produto cadastrado",product_updated:"Produto atualizado",product_status:"Status do produto",version_created:"Versão criada",version_duplicated:"Versão duplicada",version_updated:"Ficha atualizada",version_status:"Status da versão",file_uploaded:"Arquivo enviado",file_removed:"Arquivo removido",file_updated:"Descrição do arquivo",composition_updated:"Composição atualizada"};
async function read<T extends "products"|"product_categories"|"product_versions"|"product_components"|"product_materials"|"product_extra_costs"|"product_files"|"product_history">(table:T,org:string){const {data,error}=await supabase.from(table).select("*").eq("organization_id",org);if(error)throw error;return data as unknown as Tables<T>[];}
export async function productData(org:string){
 const [products,categories,versions,components,materials,extras,files,history,filaments,spools,colors,printers,profiles]=await Promise.all([
 read("products",org),read("product_categories",org),read("product_versions",org),read("product_components",org),read("product_materials",org),read("product_extra_costs",org),read("product_files",org),read("product_history",org),
 supabase.from("filaments").select("id,name,active,color_id").eq("organization_id",org),supabase.from("filament_spools").select("id,code,filament_id,status").eq("organization_id",org),supabase.from("filament_colors").select("id,name,hex").eq("organization_id",org),supabase.from("printers").select("id,name,status").eq("organization_id",org),supabase.from("profiles").select("id,full_name")]);
 for(const r of [filaments,spools,colors,printers,profiles])if(r.error)throw r.error;
 const paths=[...products.flatMap(p=>p.image_path?[p.image_path]:[]),...files.filter(f=>f.is_gallery&&!f.removed_at).map(f=>f.storage_path)];
 const images:Record<string,string>={};if(paths.length){const {data,error}=await supabase.storage.from("product-files").createSignedUrls(paths,3600);if(error)throw error;for(const r of data)if(r.path&&r.signedUrl)images[r.path]=r.signedUrl;}
 return {products:products.sort((a,b)=>b.updated_at.localeCompare(a.updated_at)),categories,versions:versions.sort((a,b)=>b.created_at.localeCompare(a.created_at)),components,materials,extras,files,history:history.sort((a,b)=>b.created_at.localeCompare(a.created_at)),filaments:filaments.data??[],spools:spools.data??[],colors:colors.data??[],printers:printers.data??[],profiles:profiles.data??[],images};
}
export type ProductData=Awaited<ReturnType<typeof productData>>;
export const productsQuery=(org:string)=>queryOptions({queryKey:["products",org],queryFn:()=>productData(org)});
export async function saveProduct(org:string,id:string|null,patch:Omit<TablesInsert<"products">,"organization_id">){const r=id?await supabase.from("products").update(patch).eq("id",id).eq("organization_id",org).select("id").single():await supabase.from("products").insert({...patch,organization_id:org}).select("id").single();if(r.error)throw r.error;return r.data.id;}
export async function productStatus(org:string,id:string,status:Product["status"]){const {error}=await supabase.from("products").update({status}).eq("id",id).eq("organization_id",org);if(error)throw error;}
export async function saveCategory(org:string,id:string|null,patch:{name:string;active:boolean}){const r=id?await supabase.from("product_categories").update(patch).eq("id",id).eq("organization_id",org):await supabase.from("product_categories").insert({...patch,organization_id:org});if(r.error)throw r.error;}
export async function saveVersion(org:string,product:string,id:string|null,patch:TablesUpdate<"product_versions">){const r=id?await supabase.from("product_versions").update(patch).eq("id",id).eq("organization_id",org).select("id").single():await supabase.from("product_versions").insert({...patch,organization_id:org,product_id:product,name:patch.name??"",version_number:patch.version_number??""}).select("id").single();if(r.error)throw r.error;return r.data.id;}
export async function activateVersion(id:string){const {error}=await supabase.rpc("activate_product_version",{_version:id});if(error)throw error;}
export async function duplicateVersion(source:string,number:string,name:string,changes:string){const {data,error}=await supabase.rpc("duplicate_product_version",{_source:source,_number:number,_name:name,_changes:changes});if(error)throw error;return data;}
export async function duplicateProduct(id:string,name:string,sku:string){const {data,error}=await supabase.rpc("duplicate_product",{_product:id,_name:name,_sku:sku});if(error)throw error;return data;}
export async function saveComponent(org:string,version:string,id:string|null,patch:Omit<TablesInsert<"product_components">,"organization_id"|"version_id">){const r=id?await supabase.from("product_components").update(patch).eq("id",id).eq("organization_id",org):await supabase.from("product_components").insert({...patch,organization_id:org,version_id:version});if(r.error)throw r.error;}
export async function saveMaterial(org:string,version:string,id:string|null,patch:Omit<TablesInsert<"product_materials">,"organization_id"|"version_id">){const r=id?await supabase.from("product_materials").update(patch).eq("id",id).eq("organization_id",org):await supabase.from("product_materials").insert({...patch,organization_id:org,version_id:version});if(r.error)throw r.error;}
export async function saveExtra(org:string,version:string,id:string|null,patch:Omit<TablesInsert<"product_extra_costs">,"organization_id"|"version_id">){const r=id?await supabase.from("product_extra_costs").update(patch).eq("id",id).eq("organization_id",org):await supabase.from("product_extra_costs").insert({...patch,organization_id:org,version_id:version});if(r.error)throw r.error;}
export async function deleteTechnical(org:string,table:"product_materials"|"product_components"|"product_extra_costs",id:string){const {error}=await supabase.from(table).delete().eq("id",id).eq("organization_id",org);if(error)throw error;}
export async function uploadProductFile(org:string,product:string,file:File,info:{version_id?:string|null;component_id?:string|null;description?:string|null;is_gallery?:boolean}){
 const err=validateProductFile(file.name,file.size);if(err)throw new Error(err);
 const ext=file.name.split(".").pop()?.toLowerCase()??"";
 const path=`${org}/${product}/${crypto.randomUUID()}.${ext}`;
 const {error}=await supabase.storage.from("product-files").upload(path,file,{contentType:file.type||"application/octet-stream"});if(error)throw error;
 const r=await supabase.from("product_files").insert({...info,organization_id:org,product_id:product,storage_path:path,file_name:file.name,format:ext,size_bytes:file.size}).select("id").single();if(r.error)throw r.error;return path;
}
export async function removeProductFile(org:string,id:string){const {error}=await supabase.from("product_files").update({removed_at:new Date().toISOString()}).eq("id",id).eq("organization_id",org);if(error)throw error;}
export async function downloadProductFile(file:ProductFile){const {data,error}=await supabase.storage.from("product-files").createSignedUrl(file.storage_path,60,{download:file.file_name});if(error)throw error;return data.signedUrl;}
export function productError(e:unknown){const msg=e&&typeof e==="object"&&"message" in e?String(e.message):String(e);const rules:[RegExp,string][]=[[/products_sku_uq/,"Este SKU já está em uso nesta empresa."],[/product_versions.*key|product_versions_one_active/,"Número de versão já utilizado ou outra versão ativa. Use Ativar versão."],[/product_categories_name_uq/,"Já existe uma categoria com esse nome."],[/version_locked|file_locked/,"Esta versão está preservada. Duplique para alterar a ficha."],[/spool_filament_mismatch/,"A bobina precisa pertencer ao filamento selecionado."],[/has_history|foreign key/,"Este registro possui vínculos. Preserve o histórico."],[/permission denied|row-level security/,"Você não tem permissão para esta operação."],[/check constraint|invalid_reference|version_must_start_draft/,"Confira os valores e vínculos informados."],[/Validação:|Formato|50 MB|arquivo vazio/,msg.replace("Validação: ","")]];return rules.find(([r])=>r.test(msg))?.[1]??"Não foi possível salvar. Confira os dados e tente novamente.";}
